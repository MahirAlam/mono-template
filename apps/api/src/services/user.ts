import { AppError } from "@api/lib/errors";
import { db, type InferSelectModel, orm, type SQL } from "@repo/db";
import { accountsTable, usersTable } from "@repo/db/schema";
import type { CreateUserData, UpdateUserData, UserListParams } from "@repo/types";
import { hashPassword } from "better-auth/crypto";

const { eq, ne, and, or, ilike, desc, count } = orm;

type DbUser = InferSelectModel<typeof usersTable>;

export const getAllUsers = async (
  params: UserListParams = {},
): Promise<{
  users: Omit<DbUser, "bio" | "skills" | "emailVerifiedAt">[];
  total: number;
  page: number;
  limit: number;
}> => {
  const { page = 1, limit = 20, search, role } = params;
  const skip = (page - 1) * limit;

  try {
    const filters: (SQL | undefined)[] = [ne(usersTable.role, "SUPER_ADMIN")];

    if (search) {
      filters.push(
        or(ilike(usersTable.email, `%${search}%`), ilike(usersTable.name, `%${search}%`)),
      );
    }

    if (role && role !== "SUPER_ADMIN") {
      filters.push(eq(usersTable.role, role));
    }

    const where = and(...filters);

    const [usersList, totalRes] = await Promise.all([
      db
        .select({
          id: usersTable.id,
          email: usersTable.email,
          name: usersTable.name,
          image: usersTable.image,
          role: usersTable.role,
          emailVerified: usersTable.emailVerified,
          createdAt: usersTable.createdAt,
          updatedAt: usersTable.updatedAt,
        })
        .from(usersTable)
        .where(where)
        .orderBy(desc(usersTable.createdAt))
        .offset(skip)
        .limit(limit),
      db.select({ value: count() }).from(usersTable).where(where),
    ]);

    return { users: usersList, total: totalRes[0]?.value ?? 0, page, limit };
  } catch (error) {
    console.error("Error fetching users:", error);
    throw new AppError("USERS_FETCH_ERROR", "Failed to fetch users", 500);
  }
};

export const getUserCount = async (): Promise<number> => {
  try {
    const res = await db.select({ value: count() }).from(usersTable);
    return res[0]?.value ?? 0;
  } catch (error) {
    console.error("Error counting users:", error);
    throw new AppError("USER_COUNT_ERROR", "Failed to count users", 500);
  }
};

export const getUserById = async (userId: string): Promise<DbUser | null> => {
  try {
    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.id, userId),
      with: {
        settings: true,
      },
    });

    if (!user) {
      return null;
    }

    // Prevent viewing SUPER_ADMIN users
    if (user.role === "SUPER_ADMIN") {
      return null;
    }

    return user;
  } catch (error) {
    console.error("Error fetching user by ID:", error);
    throw new AppError("USER_FETCH_ERROR", "Failed to fetch user", 500);
  }
};

export const getUserByEmail = async (email: string): Promise<DbUser | null> => {
  try {
    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.email, email),
      with: {
        settings: true,
      },
    });

    if (!user) {
      return null;
    }

    // Prevent viewing SUPER_ADMIN users
    if (user.role === "SUPER_ADMIN") {
      return null;
    }

    return user;
  } catch (error) {
    console.error("Error fetching user by email:", error);
    throw new AppError("USER_FETCH_ERROR", "Failed to fetch user", 500);
  }
};

export const createUser = async (data: CreateUserData): Promise<DbUser> => {
  try {
    const hashedPassword = await hashPassword(data.password);

    return await db.transaction(async (tx) => {
      const newUserRes = await tx
        .insert(usersTable)
        .values({
          id: crypto.randomUUID(),
          email: data.email,
          name: data.name,
          image: data.image,
        })
        .returning();

      const newUser = newUserRes[0];

      if (!newUser) {
        throw new AppError("USER_CREATE_ERROR", "Failed to create user", 500);
      }

      // await tx.insert(userSettings).values({
      //   id: crypto.randomUUID(),
      //   userId: newUser.id,
      // });

      if (data.password) {
        await tx.insert(accountsTable).values({
          id: crypto.randomUUID(),
          accountId: newUser.id,
          providerId: "credential",
          userId: newUser.id,
          password: hashedPassword,
        });
      }

      return newUser;
    });
  } catch (error) {
    console.error("Error creating user:", error);
    throw new AppError("USER_CREATE_ERROR", "Failed to create user", 500);
  }
};

export const adminCreateUser = async (data: {
  email: string;
  name: string;
  role: "USER" | "ADMIN" | "SUPER_ADMIN";
  password: string;
  image?: string | null;
}): Promise<{ user: DbUser; password: string }> => {
  try {
    // Prevent creating SUPER_ADMIN users
    if (data.role === "SUPER_ADMIN") {
      throw new AppError("FORBIDDEN", "Cannot create SUPER_ADMIN users", 403);
    }

    const existingUserRes = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.email, data.email))
      .limit(1);

    if (existingUserRes.length > 0) {
      throw new AppError("EMAIL_EXISTS", "A user with this email already exists", 400);
    }

    const hashedPassword = await hashPassword(data.password);

    const user = await db.transaction(async (tx) => {
      const newUserRes = await tx
        .insert(usersTable)
        .values({
          id: crypto.randomUUID(),
          email: data.email,
          name: data.name,
          role: data.role,
          emailVerified: true,
        })
        .returning();

      const newUser = newUserRes[0];

      if (!newUser) {
        throw new AppError("USER_CREATE_ERROR", "Failed to create user", 500);
      }

      // await tx.insert(userSettings).values({
      //   id: crypto.randomUUID(),
      //   userId: newUser.id,
      // });

      await tx.insert(accounts).values({
        id: crypto.randomUUID(),
        accountId: newUser.id,
        providerId: "credential",
        userId: newUser.id,
        password: hashedPassword,
      });

      return newUser;
    });

    return {
      user,
      password: data.password,
    };
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error("Error creating user:", error);
    throw new AppError("USER_CREATE_ERROR", "Failed to create user", 500);
  }
};

export const verifyUserEmail = async (userId: string): Promise<DbUser> => {
  try {
    const [res] = await db
      .update(usersTable)
      .set({ emailVerified: true, updatedAt: new Date() })
      .where(eq(usersTable.id, userId))
      .returning();

    if (!res) {
      throw new AppError("USER_NOT_FOUND", "User not found", 404);
    }

    return res;
  } catch (error) {
    console.error("Error verifying user email:", error);
    throw new AppError("VERIFY_ERROR", "Failed to verify user email", 500);
  }
};

export const unverifyUserEmail = async (userId: string): Promise<DbUser> => {
  try {
    const [res] = await db
      .update(usersTable)
      .set({ emailVerified: false, updatedAt: new Date() })
      .where(eq(usersTable.id, userId))
      .returning();

    if (!res) {
      throw new AppError("USER_NOT_FOUND", "User not found", 404);
    }

    return res;
  } catch (error) {
    console.error("Error unverifying user email:", error);
    throw new AppError("UNVERIFY_ERROR", "Failed to unverify user email", 500);
  }
};

export const updateUser = async (userId: string, data: UpdateUserData): Promise<DbUser> => {
  try {
    // Check if user is SUPER_ADMIN
    const existingUserRes = await db
      .select({ role: usersTable.role })
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .limit(1);

    const existingUser = existingUserRes[0];

    if (existingUser?.role === "SUPER_ADMIN") {
      throw new AppError("FORBIDDEN", "Cannot modify SUPER_ADMIN users", 403);
    }

    // Prevent setting role to SUPER_ADMIN
    if (data.role === "SUPER_ADMIN") {
      throw new AppError("FORBIDDEN", "Cannot set role to SUPER_ADMIN", 403);
    }

    const [res] = await db
      .update(usersTable)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(usersTable.id, userId))
      .returning();

    if (!res) {
      throw new AppError("USER_NOT_FOUND", "User not found", 404);
    }

    return res;
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error("Error updating user:", error);
    throw new AppError("USER_UPDATE_ERROR", "Failed to update user", 500);
  }
};

export const deleteUser = async (userId: string): Promise<void> => {
  try {
    // Check if user is SUPER_ADMIN
    const existingUserRes = await db
      .select({ role: usersTable.role })
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .limit(1);

    const existingUser = existingUserRes[0];

    if (existingUser?.role === "SUPER_ADMIN") {
      throw new AppError("FORBIDDEN", "Cannot delete SUPER_ADMIN users", 403);
    }

    await db.delete(usersTable).where(eq(usersTable.id, userId));
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error("Error deleting user:", error);
    throw new AppError("USER_DELETE_ERROR", "Failed to delete user", 500);
  }
};

// export const getUserSettings = async (userId: string): Promise<UserSettings> => {
//   try {
//     const results = await db
//       .select()
//       .from(userSettings)
//       .where(eq(userSettings.userId, userId))
//       .limit(1);

//     let settings = results[0];

//     if (!settings) {
//       const newSettings = await db
//         .insert(userSettings)
//         .values({
//           id: crypto.randomUUID(),
//           userId,
//         })
//         .returning();

//       settings = newSettings[0];

//       // Add this guard
//       if (!settings) {
//         throw new Error("Failed to create default user settings");
//       }
//     }

//     // Now TypeScript knows settings is definitely UserSettings
//     return settings;
//   } catch (error) {
//     console.error("Error fetching user settings:", error);
//     throw new AppError("SETTINGS_FETCH_ERROR", "Failed to fetch user settings", 500);
//   }
// };

// export const updateUserSettings = async (
//   userId: string,
//   data: UpdateUserSettingsData,
// ): Promise<UserSettings> => {
//   try {
//     // Ensure settings exist first
//     await getUserSettings(userId);

//     const res = await db
//       .update(userSettings)
//       .set({ ...data, updatedAt: new Date() })
//       .where(eq(userSettings.userId, userId))
//       .returning();

//     const updatedSettings = res[0];

//     // Explicit check to satisfy TypeScript and handle potential DB failures
//     if (!updatedSettings) {
//       throw new Error("Update returned no records");
//     }

//     return updatedSettings;
//   } catch (error) {
//     console.error("Error updating user settings:", error);
//     throw new AppError("SETTINGS_UPDATE_ERROR", "Failed to update user settings", 500);
//   }
// };

export const isEmailTaken = async (email: string, excludeUserId?: string): Promise<boolean> => {
  try {
    const results = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1);

    const user = results[0];

    if (!user) return false;
    if (excludeUserId && user.id === excludeUserId) return false;

    return true;
  } catch (error) {
    console.error("Error checking email:", error);
    throw new AppError("EMAIL_CHECK_ERROR", "Failed to check email", 500);
  }
};
