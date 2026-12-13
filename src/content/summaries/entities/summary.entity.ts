import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { SavedContent } from '../../saved-contents/entities/saved-content.entity';

@Entity('summaries')
export class Summary {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text' })
  summary: string;

  @ManyToOne(
    () => SavedContent,
    (savedContent: SavedContent) => savedContent.summaries,
  )
  savedContent: SavedContent;

  @CreateDateColumn({
    name: 'created_at',
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
  })
  updatedAt: Date;
}
