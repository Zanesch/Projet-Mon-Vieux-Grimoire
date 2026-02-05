const mongoose = require("mongoose");

/**
 * Schema Book (avec averageRating et recalcul automatique)
 */
const bookSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    author: {
      type: String,
      required: true,
    },
    year: {
      type: Number,
    },
    genre: {
      type: String,
    },
    imageUrl: {
      type: String,
    },
    ratings: {
      type: [
        {
          userId: { type: String, required: true },
          grade: { type: Number, required: true, min: 0, max: 5 },
        },
      ],
      default: [],
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, versionKey: false }, // <- IMPORTANT !
    toObject: { virtuals: true },
  }
);

/**
 * Virtual 'id' basé sur '_id'
 */
bookSchema.virtual("id").get(function () {
  return this._id.toString();
});

/**
 * Middleware pour recalculer automatiquement la note moyenne avant chaque sauvegarde
 */
bookSchema.pre("save", function (next) {
  if (this.ratings.length === 0) {
    this.averageRating = 0;
  } else {
    const sum = this.ratings.reduce((acc, r) => acc + r.grade, 0);
    this.averageRating = sum / this.ratings.length;
  }
  next();
});

/**
 * Model Book
 */
const Book = mongoose.model("Book", bookSchema);

module.exports = { Book };
