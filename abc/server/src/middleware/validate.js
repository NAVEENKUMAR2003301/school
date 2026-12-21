import { validationResult, body, param } from "express-validator";

// Re-export so routes can do:
//   import { body, param, handleValidation } from "../middleware/validate.js";
export { body, param };

/**
 * Collects express-validator errors and returns 400 with details.
 * Use as the last middleware in a route's chain.
 */
export const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed",
      errors: errors.array().map((e) => ({ field: e.path, msg: e.msg })),
    });
  }
  next();
};

/**
 * Strong-password rule for teacher / HM password changes.
 * - 6–72 chars (bcrypt limit is 72 bytes)
 * - at least one letter
 * - at least one digit
 * Attach to `newPassword` in the route: `strongPassword(), handleValidation`
 */
export const strongPassword = () =>
  body("newPassword")
    .optional({ checkFalsy: true })
    .isLength({ min: 6, max: 72 })
    .withMessage("Password must be 6–72 characters")
    .matches(/[a-zA-Z]/)
    .withMessage("Password must contain a letter")
    .matches(/[0-9]/)
    .withMessage("Password must contain a digit");

/**
 * Validates the :classId route param as an integer 1–8.
 */
export const classIdParam = () =>
  param("classId").isInt({ min: 1, max: 8 }).withMessage("classId must be 1–8");