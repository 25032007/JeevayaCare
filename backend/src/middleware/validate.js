function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0];
        if (field && !errors[field]) {
          errors[field] = issue.message;
        }
      }
      return res.status(400).json({
        message: "Please check the highlighted fields",
        errors,
      });
    }

    // Pass Zod's trimmed and coerced values forward instead of raw input.
    req.body = result.data;
    next();
  };
}

module.exports = validate;
