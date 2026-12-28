// One delivery record for each new report submitted while email is enabled.
// Keep existing contact_messages and the support team's resolution status intact.
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/db.js';
import { ContactMessage } from './ContactMessage.js';

export class ContactEmail extends Model {}

ContactEmail.init({
  messageId: {
    type: DataTypes.UUID, primaryKey: true, field: 'message_id',
    references: { model: ContactMessage, key: 'id' }, onDelete: 'CASCADE',
  },
  role: { type: DataTypes.STRING, allowNull: false },
  attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  nextAttempt: { type: DataTypes.DATE, field: 'next_attempt' },
  providerId: { type: DataTypes.STRING, field: 'provider_id' },
}, {
  sequelize, tableName: 'contact_emails', timestamps: false,
  indexes: [{ fields: ['next_attempt'] }],
});
