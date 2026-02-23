'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('appointments', {
      id: {
        type:          Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey:    true,
        allowNull:     false,
      },
      patient_name: {
        type:      Sequelize.STRING(150),
        allowNull: false,
      },
      email: {
        type:      Sequelize.STRING(150),
        allowNull: false,
      },
      phone: {
        type:      Sequelize.STRING(30),
        allowNull: false,
      },
      dni: {
        type:      Sequelize.STRING(20),
        allowNull: true,
      },
      service: {
        type:      Sequelize.STRING(100),
        allowNull: false,
      },
      scheduled_date: {
        type:      Sequelize.DATE,
        allowNull: false,
      },
      notes: {
        type:      Sequelize.TEXT,
        allowNull: true,
      },
      status: {
        type: Sequelize.ENUM(
          'scheduled',
          'checked_in',
          'in_service',
          'completed',
          'no_show',
          'cancelled'
        ),
        allowNull:    false,
        defaultValue: 'scheduled',
      },
      checked_in_at: {
        type:      Sequelize.DATE,
        allowNull: true,
      },
      service_start_at: {
        type:      Sequelize.DATE,
        allowNull: true,
      },
      completed_at: {
        type:      Sequelize.DATE,
        allowNull: true,
      },
      created_at: {
        type:      Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('NOW()'),
      },
      updated_at: {
        type:      Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('NOW()'),
      },
    })

    // Índices para mejorar las consultas más comunes
    await queryInterface.addIndex('appointments', ['scheduled_date'])
    await queryInterface.addIndex('appointments', ['status'])
    await queryInterface.addIndex('appointments', ['email'])
  },

  async down(queryInterface) {
    await queryInterface.dropTable('appointments')
    /* await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_appointments_status";'
    ) */
  },
}
