import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './user.schema';

@Injectable()
export class AuthService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async register(createUserDto: { name: string; email: string; password: string; phone: string }) {
    const existingUser = await this.userModel.findOne({ email: createUserDto.email }).exec();

    if (existingUser) {
      throw new UnauthorizedException('Email already registered');
    }

    const newUser = new this.userModel(createUserDto);
    await newUser.save();

    return {
      success: true,
      message: 'User registered successfully',
    };
  }

  async login(loginDto: { email: string; password: string }) {
    const user = await this.userModel.findOne({ email: loginDto.email }).exec();

    if (!user || user.password !== loginDto.password) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const { password, ...userWithoutPassword } = user.toObject();

    return {
      success: true,
      message: 'Login successful',
      user: userWithoutPassword,
    };
  }
}
