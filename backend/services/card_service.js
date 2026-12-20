//Creates and saves the card in MongoDB

/*When a user creates a card, our service must:
1. Find the list using listId.
2. Find the last card in that list.
3. Calculate the new card's position.
4. Create the card in MongoDB.
5. Return the created card. */

const Card = require("../models/Card");
const List = require("../models/List");

const createCard = async (listId, title, userId) => {
  const list = await List.findById(listId);

  if (!list) {
    return null;
  }

  const lastCard = await Card.findOne({ listId }).sort({ position: -1 });

  const position = lastCard ? lastCard.position + 1 : 0;

  const card = await Card.create({
    boardId: list.boardId,
    listId,
    title,
    position,
    createdBy: userId,
  });

  return card;
};

const moveCard = async (card, boardId, destinationListId, position) => {
  const sourceListId = card.listId;
  const sourceList = await List.findOne({
    _id: sourceListId,
    boardId,
  });
  const destinationList = await List.findOne({
    _id: destinationListId,
    boardId,
  });

  if (!sourceList || !destinationList) {
    return null;
  }

  const isSameList = String(sourceListId) === String(destinationListId);
  const sourceCards = await Card.find({ listId: sourceListId })
    .sort({ position: 1, _id: 1 })
    .lean();

  const cardId = String(card._id);
  const movingCard = sourceCards.find(
    (item) => String(item._id) === cardId
  );

  if (!movingCard) {
    return null;
  }

  let destinationCards = [];
  if (!isSameList) {
    destinationCards = await Card.find({ listId: destinationListId })
      .sort({ position: 1, _id: 1 })
      .lean();
  }

  const sourceWithoutCard = sourceCards.filter(
    (item) => String(item._id) !== cardId
  );
  const targetListLength = isSameList
    ? sourceWithoutCard.length
    : destinationCards.length;
  const targetPosition = Math.min(position, targetListLength);

  if (isSameList) {
    sourceWithoutCard.splice(targetPosition, 0, movingCard);
  } else {
    destinationCards.splice(targetPosition, 0, movingCard);
  }

  const updates = [];
  const addUpdates = (cards, listId) => {
    cards.forEach((item, index) => {
      updates.push({
        updateOne: {
          filter: { _id: item._id },
          update: {
            $set: {
              listId,
              position: index,
            },
          },
        },
      });
    });
  };

  if (isSameList) {
    addUpdates(sourceWithoutCard, sourceListId);
  } else {
    addUpdates(sourceWithoutCard, sourceListId);
    addUpdates(destinationCards, destinationListId);
  }

  await Card.bulkWrite(updates);
  return Card.findById(card._id).lean();
};

module.exports = {
  createCard,
  moveCard,
};
 /*
 function's workflow
1. Find the list using listId.
2. If the list doesn't exist, return null.
3. Find the card with the highest position in that list.
4. Calculate the next position.
5. Create the card with its required information.
6. Return the newly created card.
*/