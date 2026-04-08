import bcryptjs from 'bcryptjs';
import { supabase, User } from './supabase';

// Salt rounds for bcrypt
const SALT_ROUNDS = 10;

/**
 * Hash a password using bcryptjs
 */
export async function hashPassword(password: string): Promise<string> {
  return bcryptjs.hash(password, SALT_ROUNDS);
}

/**
 * Compare a plain password with a hashed password
 */
export async function comparePassword(
  plainPassword: string,
  hashedPassword: string
): Promise<boolean> {
  return bcryptjs.compare(plainPassword, hashedPassword);
}

/**
 * Create a new user in the database
 */
export async function createUser(
  email: string,
  username: string,
  password: string
): Promise<User | null> {
  try {
    const hashedPassword = await hashPassword(password);

    const { data, error } = await supabase
      .from('users')
      .insert({
        email,
        username,
        password_hash: hashedPassword,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating user:', error);
      return null;
    }

    return data as User;
  } catch (error) {
    console.error('Error in createUser:', error);
    return null;
  }
}

/**
 * Get user by email
 */
export async function getUserByEmail(email: string): Promise<User | null> {
  try {
    const { data, error } = await supabase
      .from('users')
      .select()
      .eq('email', email)
      .single();

    if (error || !data) {
      return null;
    }

    return data as User;
  } catch (error) {
    console.error('Error in getUserByEmail:', error);
    return null;
  }
}

/**
 * Get user by username
 */
export async function getUserByUsername(username: string): Promise<User | null> {
  try {
    const { data, error } = await supabase
      .from('users')
      .select()
      .eq('username', username)
      .single();

    if (error || !data) {
      return null;
    }

    return data as User;
  } catch (error) {
    console.error('Error in getUserByUsername:', error);
    return null;
  }
}

/**
 * Get user by ID
 */
export async function getUserById(userId: string): Promise<User | null> {
  try {
    const { data, error } = await supabase
      .from('users')
      .select()
      .eq('id', userId)
      .single();

    if (error || !data) {
      return null;
    }

    return data as User;
  } catch (error) {
    console.error('Error in getUserById:', error);
    return null;
  }
}

/**
 * Verify user credentials
 */
export async function verifyCredentials(
  email: string,
  password: string
): Promise<User | null> {
  try {
    const user = await getUserByEmail(email);
    if (!user) {
      return null;
    }

    const isPasswordValid = await comparePassword(password, user.password_hash || '');
    if (!isPasswordValid) {
      return null;
    }

    return user;
  } catch (error) {
    console.error('Error in verifyCredentials:', error);
    return null;
  }
}

/**
 * Update user preferences (categories)
 */
export async function updateUserPreferences(
  userId: string,
  categoryIds: number[]
): Promise<boolean> {
  try {
    // First, delete existing preferences
    await supabase.from('user_preferences').delete().eq('user_id', userId);

    // Then insert new preferences
    if (categoryIds.length > 0) {
      const preferencesToInsert = categoryIds.map((categoryId) => ({
        user_id: userId,
        category_id: categoryId,
      }));

      const { error } = await supabase
        .from('user_preferences')
        .insert(preferencesToInsert);

      if (error) {
        console.error('Error updating preferences:', error);
        return false;
      }
    }

    return true;
  } catch (error) {
    console.error('Error in updateUserPreferences:', error);
    return false;
  }
}

/**
 * Get user preferences
 */
export async function getUserPreferences(userId: string): Promise<number[]> {
  try {
    const { data, error } = await supabase
      .from('user_preferences')
      .select('category_id')
      .eq('user_id', userId);

    if (error) {
      console.error('Error fetching preferences:', error);
      return [];
    }

    return data.map((pref) => pref.category_id);
  } catch (error) {
    console.error('Error in getUserPreferences:', error);
    return [];
  }
}
