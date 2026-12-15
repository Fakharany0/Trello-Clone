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

module.exports = {
  createCard,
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