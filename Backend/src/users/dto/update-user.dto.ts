import { OmitType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import { CreateUserDto } from './create-user.dto';
import { IsIn, IsNotEmpty, IsNumber, IsString, Max, Min, MinLength } from 'class-validator';

export class UpdateUserDto extends OmitType(CreateUserDto, ['password'] as const) {
    @IsNotEmpty({ message: '_id không được để trống', })
    _id: string;
}

export class UpdateProfileDto {
    @IsString({ message: 'Họ tên phải là chuỗi ký tự' })
    @IsNotEmpty({ message: 'Họ tên không được để trống' })
    name: string;

    @Type(() => Number)
    @IsNumber({}, { message: 'Tuổi phải là số' })
    @Min(1, { message: 'Tuổi phải lớn hơn 0' })
    @Max(120, { message: 'Tuổi không hợp lệ' })
    @IsNotEmpty({ message: 'Tuổi không được để trống' })
    age: number;

    @IsIn(['MALE', 'FEMALE', 'OTHER', 'male', 'female', 'other'], {
        message: 'Giới tính phải là MALE, FEMALE hoặc OTHER',
    })
    @IsNotEmpty({ message: 'Giới tính không được để trống' })
    gender: string;

    @IsString({ message: 'Địa chỉ phải là chuỗi ký tự' })
    @IsNotEmpty({ message: 'Địa chỉ không được để trống' })
    address: string;
}

export class ChangePasswordDto {
    @IsString({ message: 'Mật khẩu hiện tại phải là chuỗi ký tự' })
    @IsNotEmpty({ message: 'Mật khẩu hiện tại không được để trống' })
    currentPassword: string;

    @IsString({ message: 'Mật khẩu mới phải là chuỗi ký tự' })
    @MinLength(6, { message: 'Mật khẩu mới phải có ít nhất 6 ký tự' })
    @IsNotEmpty({ message: 'Mật khẩu mới không được để trống' })
    newPassword: string;
}
