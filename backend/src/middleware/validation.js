import Joi from 'joi';

export const uploadValidation = (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({
      error: 'No file uploaded',
      message: 'Please select a PDF file to upload'
    });
  }
  next();
};

export const analysisValidation = (req, res, next) => {
  const schema = Joi.object({
    text: Joi.string().min(10).max(50000).required().messages({
      'string.min': 'Document text is too short',
      'string.max': 'Document text is too long',
      'any.required': 'Document text is required'
    }),
    rules: Joi.array()
      .items(Joi.string().min(5).max(500).required())
      .min(1)
      .max(5)
      .required()
      .messages({
        'array.min': 'At least one rule is required',
        'array.max': 'Maximum 5 rules allowed',
        'string.min': 'Rule must be at least 5 characters long',
        'string.max': 'Rule must be less than 500 characters',
        'any.required': 'Rules array is required'
      })
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      error: 'Validation failed',
      details: error.details.map(detail => detail.message)
    });
  }

  next();
};