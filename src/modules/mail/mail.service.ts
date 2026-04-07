import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;

  constructor(private readonly configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('MAIL_HOST'),
      port: Number(this.configService.get<string>('MAIL_PORT')) || 587,
      secure: this.configService.get<string>('MAIL_SECURE') === 'true',
      auth: {
        user: this.configService.get<string>('MAIL_USER'),
        pass: this.configService.get<string>('MAIL_PASS'),
      },
    });
  }

  async sendEmail(params: {
    from?: string;
    to: string;
    subject: string;
    html: string;
  }) {
    const mailOptions = {
      from: params.from || '"Kiktr" <info@kiktr.com>',
      to: params.to,
      subject: params.subject,
      html: params.html,
    };

    try {
      const result = await this.transporter.sendMail(mailOptions);
      return result;
    } catch (error) {
      throw new Error(
        `E-posta gönderimi sırasında hata oluştu: ${error.message}`,
      );
    }
  }
}
