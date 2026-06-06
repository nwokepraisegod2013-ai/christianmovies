// ─── DTOs ─────────────────────────────────────────────────────────────────────
// dto/register.dto.ts
import {
  IsEmail, IsString, MinLength, MaxLength,
  IsOptional, Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ minLength: 8 })
  @IsString()
  @MinLength(8)
  @MaxLength(100)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: 'Password must contain uppercase, lowercase, and a number',
  })
  password: string;

  @ApiProperty({ example: 'Chukwuemeka' })
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  firstName: string;

  @ApiProperty({ example: 'Okonkwo' })
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  lastName: string;
}
