import { IsEnum, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ApplicantStatus } from 'src/common/enums/applicant.enum';

export class UpdateApplicantStatusDto {
  @ApiProperty({
    enum: ApplicantStatus,
    description: 'New status for the job applicant',
    example: ApplicantStatus.HIRED,
  })
  @IsEnum(ApplicantStatus)
  @IsNotEmpty()
  status: ApplicantStatus;
}
