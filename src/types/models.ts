// 데이터 모델 정의
export type TagId = "hot" | "warm" | "cold" | "vip" | "deal";

export interface Customer {
  id: string;
  name: string;
  phone: string;
  oneLine: string;
  memo: string;
  carInterest: string;
  tagIds: TagId[];
  lastContactAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Reminder {
  id: string;
  customerId: string;
  title: string;
  dueAt: string;
  completed: boolean;
  createdAt: string;
}
