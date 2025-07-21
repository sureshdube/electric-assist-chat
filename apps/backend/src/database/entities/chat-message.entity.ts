import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { Chat } from './chat.entity';

export enum MessageSender {
  USER = 'user',
  SYSTEM = 'system',
}

@Entity('chat_messages')
export class ChatMessage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Chat, (chat) => chat.messages)
  chat: Chat;

  @Column()
  chatId: string;

  @Column('text')
  content: string;

  @Column({
    type: 'enum',
    enum: MessageSender,
  })
  sender: MessageSender;

  @Column({ nullable: true })
  attachmentPath: string;

  @Column({ nullable: true })
  attachmentName: string;

  @Column({ default: false })
  isUnsatisfactory: boolean;

  @CreateDateColumn()
  createdAt: Date;
}