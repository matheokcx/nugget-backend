import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const newUser: User = this.usersRepository.create(createUserDto);
    return await this.usersRepository.save(newUser);
  }

  async findOne(id: number): Promise<User | null> {
    return await this.usersRepository.findOneBy({ id });
  }

  async findOneForLogin(email: string): Promise<User | null> {
    return await this.usersRepository.findOne({
      where: { email },
      select: { id: true, fullName: true, email: true, password: true },
    });
  }

  async existsByEmail(email: string): Promise<boolean> {
    return await this.usersRepository.exists({
      where: { email: email },
    });
  }

  async markEmailVerified(id: number, email: string): Promise<boolean> {
    const { affected } = await this.usersRepository.update(
      { id, email },
      { emailVerified: true },
    );
    return !!affected;
  }

  async updatePasswordHash(id: number, passwordHash: string): Promise<void> {
    const user: User | null = await this.findOne(id);

    if (!user) {
      return;
    }

    user.password = passwordHash;
    await this.usersRepository.save(user);
  }
}
