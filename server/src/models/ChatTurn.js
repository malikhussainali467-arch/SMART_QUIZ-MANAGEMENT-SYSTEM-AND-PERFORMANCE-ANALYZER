// A question and its delivered answer are committed together in one SQLite row.
import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';

export const ChatTurn = sequelize.define('ChatTurn', {
  owner: { type: DataTypes.STRING, allowNull: false },
  requestId: { type: DataTypes.STRING, allowNull: false },
  question: { type: DataTypes.TEXT, allowNull: false },
  reply: { type: DataTypes.TEXT, allowNull: false },
  topic: { type: DataTypes.STRING, allowNull: true },
}, {
  tableName: 'chat_turns',
  indexes: [{ unique: true, fields: ['owner', 'requestId'] }, { fields: ['owner', 'id'] }],
});
