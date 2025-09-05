import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm"
@Entity()

export class User {
    @PrimaryGeneratedColumn()
    id: number;
  @Column({type:"varchar" , unique:true})


    @Column({type:"varchar"})
    email: string;

    @Column({type:String})
    password: string;

    @CreateDateColumn()
    createdAt: Date;
}