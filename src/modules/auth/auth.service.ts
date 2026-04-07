import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

import { UserService } from 'src/modules/user/user.service';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { User } from 'src/models/user.schema';
import { Company } from 'src/models/company.schema';
import { CustomException } from 'src/common/exceptions/custom.exception';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { MailService } from 'src/modules/mail/mail.service';
import { sendPasswordResetContent } from 'src/helpers/mail-html-contents';
import {
  ChangePasswordDto,
  LoginDto,
  LoginResponseDto,
  RegisterDto,
  ResetPasswordDto,
} from 'src/dtos';
import { Role } from 'src/common/enums/role.enum';
import { Subscription } from 'src/models/subscription.schema';
import {
  SubscriptionPlan,
  SubscriptionStatus,
} from 'src/common/enums/subscription.enum';
import { CustomLoggerService } from 'src/common/services/logger.service';

@Injectable()
export class AuthService {
  private readonly logger = new CustomLoggerService('AuthService');

  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private readonly mailService: MailService,
    @InjectModel(User.name) private readonly userModel: Model<User>,
    @InjectModel(Company.name) private readonly companyModel: Model<Company>,
    @InjectModel(Subscription.name)
    private readonly subscriptionModel: Model<Subscription>,
    private readonly configService: ConfigService,
  ) {}

  async validateUser(email: string, password: string): Promise<User> {
    const user = await this.userService.findByEmail(email);
    if (user && (await bcrypt.compare(password, user.password))) {
      return user;
    }
    return null;
  }

  async registerJobSeeker(registerDto: RegisterDto): Promise<LoginResponseDto> {
    await this.validateEmailNotExists(registerDto.email);

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);

    const newUser = new this.userModel({
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      email: registerDto.email,
      phone: registerDto.phone || '',
      password: hashedPassword,
      role: Role.JobSeeker,
      isActive: true,
      availabilityStatus: 'available',
      isTurkishCitizen: true,
      hasWorkPermit: true,
      hasResidencePermit: true,
      allowDataSharing: false,
    });

    const savedUser = await newUser.save();

    return this.createAuthResponse(savedUser);
  }

  async registerEmployer(registerDto: RegisterDto): Promise<LoginResponseDto> {
    await this.validateEmailNotExists(registerDto.email);

    let companyId: string;
    let savedUser: User;

    try {
      companyId = await this.createCompany(registerDto.companyInfo);

      const hashedPassword = await bcrypt.hash(registerDto.password, 10);
      const newUser = new this.userModel({
        firstName: registerDto.firstName,
        lastName: registerDto.lastName,
        email: registerDto.email,
        phone: registerDto.phone || '',
        password: hashedPassword,
        role: Role.Employer,
        companyId,
        emailNotifications: {
          newApplications: true,
          marketingEmails: true,
        },
        isActive: true,
      });

      savedUser = await newUser.save();

      // 3. Subscription oluştur
      await this.subscriptionModel.create({
        userId: savedUser._id,
        plan: SubscriptionPlan.FREE_TRIAL,
        status: SubscriptionStatus.ACTIVE,
        startDate: new Date(),
        amount: 0,
      });

      return this.createAuthResponseWithCompany(savedUser);
    } catch {
      if (savedUser) {
        try {
          await this.userModel.findByIdAndDelete(savedUser._id);
          this.logger.log(`Cleaned up user: ${savedUser._id}`);
        } catch (cleanupError) {
          this.logger.error(`Failed to cleanup user: ${cleanupError.message}`);
        }
      }

      if (companyId) {
        try {
          await this.companyModel.findByIdAndDelete(companyId);
          this.logger.log(`Cleaned up company: ${companyId}`);
        } catch (cleanupError) {
          this.logger.error(
            `Failed to cleanup company: ${cleanupError.message}`,
          );
        }
      }

      throw new CustomException('Kullanıcı kaydı sırasında hata oluştu.', 500);
    }
  }

  async login(loginDto: LoginDto): Promise<LoginResponseDto> {
    const user = await this.validateUser(loginDto.email, loginDto.password);

    if (!user) {
      throw new UnauthorizedException('Giriş bilgileri hatalı');
    }

    if (!user.isActive) {
      throw new UnauthorizedException(
        'Hesabınız pasife alınmıştır Kik ile iletişime geçiniz.',
      );
    }

    if (user.role === Role.Employer) {
      return this.createAuthResponseWithCompany(user);
    }

    return this.createAuthResponse(user);
  }

  async forgotPassword(data: {
    email: string;
    type: 'jobseeker' | 'employer';
  }) {
    const user = await this.userModel.findOne({ email: data.email });

    if (!user) {
      throw new CustomException('Bu email adresi kayıtlı değil.', 400);
    }

    const passwordResetToken = crypto.randomBytes(32).toString('hex');

    user.passwordResetToken = passwordResetToken;
    user.tokenExpiresAt = new Date(Date.now() + 3600 * 1000);
    await user.save();

    this.mailService.sendEmail({
      to: user.email,
      subject: 'Şifre Sıfırlama',
      html: sendPasswordResetContent(
        `${user.firstName} ${user.lastName}`,
        data.type === 'jobseeker'
          ? `${this.configService.get<string>('JOBSEEKER_URL')}/sifremi-sifirla?token=${passwordResetToken}`
          : `${this.configService.get<string>('EMPLOYER_URL')}/sifremi-sifirla?token=${passwordResetToken}`,
      ),
    });

    return { message: 'Şifre sıfırlama bağlantısı gönderildi.' };
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const { token, newPassword } = resetPasswordDto;

    const user = await this.userModel.findOne({
      passwordResetToken: token,
      tokenExpiresAt: { $gt: new Date() },
    });

    if (!user) {
      throw new CustomException('Token geçersiz veya süresi dolmuş.', 400);
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.passwordResetToken = null;
    user.tokenExpiresAt = null;
    await user.save();

    return { message: 'Şifre başarıyla değiştirildi.' };
  }

  async changePassword(userId: string, changePasswordDto: ChangePasswordDto) {
    const { oldPassword, newPassword } = changePasswordDto;

    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new UnauthorizedException('Kullanıcı bulunamadı.');
    }

    const isPasswordValid = await bcrypt.compare(oldPassword, user.password);
    if (!isPasswordValid) {
      throw new CustomException('Eski şifre yanlış.', 400);
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedNewPassword;

    await user.save();

    return { message: 'Şifre başarıyla değiştirildi.' };
  }

  private async validateEmailNotExists(email: string): Promise<void> {
    const existingUser = await this.userModel.findOne({ email });
    if (existingUser) {
      throw new CustomException('Bu email adresi zaten kayıtlı.', 400);
    }
  }

  private async createCompany(companyInfo: any) {
    try {
      const newCompany = new this.companyModel(companyInfo);

      const savedCompany = await newCompany.save();
      return savedCompany._id.toString();
    } catch {
      throw new CustomException('Şirket oluşturulurken hata oluştu.', 500);
    }
  }

  private createAuthResponse(user: User): LoginResponseDto {
    const payload = {
      email: user.email,
      sub: user._id,
      role: user.role,
    };
    const accessToken = this.jwtService.sign(payload);

    user.password = undefined;
    return {
      accessToken,
      user,
    };
  }

  private async createAuthResponseWithCompany(user: User) {
    const payload = {
      email: user.email,
      sub: user._id,
      role: user.role,
    };
    const accessToken = this.jwtService.sign(payload);

    const userWithCompany = await this.userModel
      .findById(user._id)
      .populate('companyId', '-__v')
      .select('-password -__v')
      .exec();

    return {
      accessToken,
      user: userWithCompany,
    };
  }
}
