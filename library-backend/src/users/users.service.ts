import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) { }

  async create(user: Partial<User>) {
    const newUser = new this.userModel(user);
    console.log('Creating user:', user);
    const saved = await newUser.save();
    const { password, ...result } = saved.toObject();
    return result;
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  async findAll() {
    const users = await this.userModel.find().exec();
    return users.map((u) => {
      const { password, ...result } = u.toObject();
      return result;
    });
  }
  async findAllNonAdmins() {
    return this.userModel.find({ role: { $ne: 'admin' } }).select('-password');
  }
  async remove(id: string) {
    return this.userModel.findByIdAndDelete(id).exec();
  }
  async findOne(id: string): Promise<Omit<User, 'password'> | null> {
    const user = await this.userModel.findById(id).exec();
    if (!user) return null;
    const { password, ...result } = user.toObject();
    return result;
  }

  async update(id: string, updateUserDto: Partial<User>) {
    const updated = await this.userModel.findByIdAndUpdate(id, updateUserDto, {
      new: true,
    }).exec();
    if (!updated) return null;
    const { password, ...result } = updated.toObject();
    return result;
  }
}
