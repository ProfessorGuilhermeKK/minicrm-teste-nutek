import { api } from "./client";

export interface Contact {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateContactInput {
  name: string;
  email?: string;
  phone?: string;
}

export async function listContacts(): Promise<Contact[]> {
  const res = await api.get<Contact[]>("/contacts");
  return res.data;
}

export async function createContact(data: CreateContactInput): Promise<Contact> {
  const res = await api.post<Contact>("/contacts", data);
  return res.data;
}

export async function deleteContact(id: string): Promise<void> {
  await api.delete(`/contacts/${id}`);
}
