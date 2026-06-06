import { IsString, IsEmail, IsOptional } from 'class-validator';
export class OAuthDto {
  @IsString() provider: string;
  @IsString() providerId: string;
  @IsEmail() email: string;
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() avatarUrl?: string;
  @IsOptional() @IsString() idToken?: string;
}
