
import mongoose from "mongoose";
import axios from "axios";
import eventModel from "../models/eventModel.js";
import reviewModel from "../models/reviewModel.js";

export const analyzeEventSentiment = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Validate event ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Event ID",
      });
    }

    // 2. Verify event ownership
    const event = await eventModel.findOne({
      _id: id,
      createdby: req.user.id,
    }).select("_id title");

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found or unauthorized",
      });
    }

    // 3. Fetch reviews for this event only
    // Python service currently supports a maximum of 200 feedbacks.
    const totalReviews = await reviewModel.countDocuments({
      event: id,
    });

    if (totalReviews === 0) {
      return res.status(400).json({
        success: false,
        message: "No reviews are available for sentiment analysis yet.",
      });
    }

    const reviews = await reviewModel.find({
      event: id,
    })
      .sort({ createdAt: -1, _id: -1 })
      .limit(200)
      .select("_id comment rating");

    // 4. Prepare data for the Python service
    const feedbacks = reviews.map((review) => ({
      comment: review.comment,
      rating: review.rating,
    }));

    const sentimentApiUrl = (
      process.env.SENTIMENT_API_URL || "http://127.0.0.1:5001"
    ).replace(/\/+$/, "");

    // 5. Call Python sentiment analysis API
    let analysisResponse;

    try {
      analysisResponse = await axios.post(
        `${sentimentApiUrl}/analyze/manual`,
        { feedbacks },
        { timeout: 300000 }
      );
    } catch (error) {
      console.error(
        "Sentiment service error:",
        error.response?.data || error.message
      );

      return res.status(503).json({
        success: false,
        message:
          "Sentiment analysis service is currently unavailable. Please try again later.",
      });
    }

    const analysis = analysisResponse.data;

    // 6. Validate the returned results before updating reviews
    if (
      !Array.isArray(analysis?.per_comment) ||
      analysis.per_comment.length !== reviews.length
    ) {
      return res.status(502).json({
        success: false,
        message: "Invalid response received from sentiment analysis service.",
      });
    }

    const allowedLabels = ["positive", "negative", "neutral"];

    const operations = [];

    for (let i = 0; i < reviews.length; i++) {
      const result = analysis.per_comment[i];

      const sentiment = String(result.label || "").toLowerCase();
      const sentimentScore = Number(result.score);

      if (
        !allowedLabels.includes(sentiment) ||
        !Number.isFinite(sentimentScore) ||
        sentimentScore < 0 ||
        sentimentScore > 1
      ) {
        return res.status(502).json({
          success: false,
          message: "Invalid sentiment result received from analysis service.",
        });
      }

      operations.push({
        updateOne: {
          filter: { _id: reviews[i]._id, event: id },
          update: {
            $set: {
              sentiment,
              sentimentScore,
            },
          },
        },
      });
    }

    // 7. Save sentiment against the original Eventure reviews
    await reviewModel.bulkWrite(operations);

    // 8. Return the complete analysis to the frontend
    return res.status(200).json({
      success: true,
      message: "Sentiment analysis completed successfully.",
      eventTitle: event.title,
      totalReviews,
      analyzedReviews: reviews.length,
      analysis,
    });

  } catch (error) {
    console.error("Event Sentiment Analysis Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to complete sentiment analysis.",
    });
  }
};
