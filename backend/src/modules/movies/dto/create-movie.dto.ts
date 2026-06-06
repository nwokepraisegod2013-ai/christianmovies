import {
  IsString, IsInt, IsOptional, IsBoolean, IsArray,
  IsEnum, Min, Max, IsUUID, MinLength, MaxLength,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateMovieDto {
  @ApiProperty() @IsString() @MinLength(2) @MaxLength(200) title: string;
  @ApiProperty() @IsString() @MinLength(20) description: string;
  @ApiPropertyOptional() @IsOptional() @IsString() longDescription?: string;
  @ApiProperty() @IsInt() @Min(1900) @Max(2100) releaseYear: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(60) duration?: number;
  @ApiPropertyOptional() @IsOptional() @IsEnum(['G','PG','PG_13','TV_G','TV_PG','TV_14']) rating?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() country?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() language?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isPremium?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isDownloadable?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isFeatured?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsString() thumbnailUrl?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() backdropUrl?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() director?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() studioId?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() ministryId?: string;
  @ApiPropertyOptional() @IsOptional() @IsArray() @IsUUID('4', { each: true }) genreIds?: string[];
  @ApiPropertyOptional() @IsOptional() @IsArray() @IsUUID('4', { each: true }) categoryIds?: string[];
  @ApiPropertyOptional() @IsOptional() @IsArray() @IsString({ each: true }) metaKeywords?: string[];
}

export class UpdateMovieDto extends CreateMovieDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsEnum(['DRAFT', 'PROCESSING', 'PUBLISHED', 'ARCHIVED'])
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  hlsS3Prefix?: string;
}

export class BrowseMoviesDto {
  @IsOptional() @IsString() sortBy?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) @Transform(({ value }) => typeof value === 'string' ? [value] : value) genres?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) @Transform(({ value }) => typeof value === 'string' ? [value] : value) categories?: string[];
  @IsOptional() @IsString() country?: string;
  @IsOptional() @IsString() language?: string;
  @IsOptional() @IsString() region?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1900) year?: number;
  @IsOptional() @Type(() => Boolean) @IsBoolean() @Transform(({ value }) => value === 'true' || value === true) isPremium?: boolean;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit?: number;
}
