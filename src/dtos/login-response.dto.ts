import { User } from 'src/models/user.schema';

export class LoginResponseDto {
  accessToken: string;
  user: User;
  company?: any; // Employer için şirket bilgileri
}
