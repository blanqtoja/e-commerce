import User from "../models/user.js";
import { NoContentError } from "../utils/errors.js";

export async function listAdmins() {
    const admins = await User.find({ role: 'ADMIN' });

    if (admins.length === 0) {
        throw new NoContentError('No administrators');
    }

    return admins; 
}

export async function listUsers() {
    const users = await User.find();

    if (users.length === 0) {
        throw new NoContentError('No users');
    }

    return users; 
}

export async function listClients() {
    const clients = await User.find({ role: 'CLIENT' });

    if (clients.length === 0) {
        throw new NoContentError('No clients');
    }

    return clients; 
}


export async function oneUserById(id) {

  const user = await User.findById(id);
  if (!user) {
    throw new NotFoundError(`User ${id} not found`);
  }

  return user;
}