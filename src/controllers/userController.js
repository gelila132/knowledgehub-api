
const prisma = require("../config/database");
const bcrypt = require("bcryptjs");
const { z } = require("zod");

// GET /api/users/me
async function getMyProfile(req, res) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        bio: true,
        profileImage: true,
        role: true,
        reputation: true,
        createdAt: true
      }
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "Profile retrieved successfully",
      user
    });
  } catch (error) {
    console.error("Get profile error:", error);
    return res.status(500).json({ message: "Could not retrieve profile" });
  }
}

// PUT /api/users/me
async function updateMyProfile(req, res) {
  try {
    const schema = z.object({
      name: z.string().trim().min(2).max(100).optional(),
      bio: z.string().max(500).nullable().optional(),
      profileImage: z.string().url().nullable().optional()
    }).refine(data => Object.keys(data).length > 0, {
      message: "Provide at least one field to update"
    });

    const parsed = schema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid profile data",
        errors: parsed.error.issues
      });
    }

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: parsed.data,
      select: {
        id: true,
        name: true,
        email: true,
        bio: true,
        profileImage: true,
        role: true,
        reputation: true,
        createdAt: true
      }
    });

    return res.status(200).json({
      message: "Profile updated successfully",
      user
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return res.status(500).json({ message: "Could not update profile" });
  }
}

// PATCH /api/users/me/password
async function changePassword(req, res) {
  try {
    const schema = z.object({
      currentPassword: z.string().min(1),
      newPassword: z.string().min(8).max(100)
    });

    const parsed = schema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid password data",
        errors: parsed.error.issues
      });
    }

    const { currentPassword, newPassword } = parsed.data;

    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!passwordMatches) {
      return res.status(400).json({
        message: "Current password is incorrect"
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await prisma.user.update({
      where: { id: req.user.id },
      data: { password: hashedPassword }
    });

    // Revoke all refresh tokens after a password change.
    await prisma.refreshToken.updateMany({
      where: {
        userId: req.user.id,
        revokedAt: null
      },
      data: { revokedAt: new Date() }
    });

    return res.status(200).json({
      message: "Password changed successfully. Please log in again."
    });
  } catch (error) {
    console.error("Change password error:", error);
    return res.status(500).json({ message: "Could not change password" });
  }
}

module.exports = {
  getMyProfile,
  updateMyProfile,
  changePassword
};
