import eventModel from "../models/eventModel.js";

export const predictEventFullness = async (eventId, clubId) => {
  const query = { _id: eventId };

  if (clubId) query.createdby = clubId;

  const event = await eventModel.findOne(query);

  if (!event) throw new Error("Event not found");

  const totalRegistrations = event.registered.length;
  const now = new Date();
  const DAY = 1000 * 60 * 60 * 24;

  if (event.seats == null || event.seats <= 0) {
    return {
      hasSeatLimit: false,
      message: "No seat limit set for this event.",
      totalRegistrations,
    };
  }

  const createdAt = new Date(event.createdAt);
  const eventDate = new Date(event.date);

  const elapsedDays = Math.max(
    (now - createdAt) / DAY,
    1
  );

  const remainingDays = Math.max(
    (eventDate - now) / DAY,
    0
  );

  const registrationRate =
    totalRegistrations / elapsedDays;

  const expectedFutureRegistrations =
    remainingDays * registrationRate;

  const projectedRegistrations =
    totalRegistrations + expectedFutureRegistrations;

  const currentFill =
    (totalRegistrations / event.seats) * 100;

  const predictedFill =
    (projectedRegistrations / event.seats) * 100;

  let confidence = "Low";

  if (elapsedDays >= 7 && totalRegistrations >= 10) {
    confidence = "High";
  } else if (elapsedDays >= 3 && totalRegistrations >= 5) {
    confidence = "Medium";
  }

  return {
    hasSeatLimit: true,
    totalRegistrations,
    totalSeats: event.seats,

    currentFill: Number(currentFill.toFixed(1)),
    predictedFill: Number(predictedFill.toFixed(1)),

    projectedRegistrations: Number(
      projectedRegistrations.toFixed(1)
    ),

    expectedFutureRegistrations: Number(
      expectedFutureRegistrations.toFixed(1)
    ),

    remainingSeats: Math.max(
      event.seats - totalRegistrations,
      0
    ),

    registrationRate: Number(
      registrationRate.toFixed(2)
    ),

    daysRemaining: Number(remainingDays.toFixed(1)),

    predictedFull: projectedRegistrations >= event.seats,

    confidence,

    message:
      remainingDays === 0
        ? "Event date has passed or is today. Showing current registration status."
        : "Forecast based on the average historical registration rate.",
  };
};