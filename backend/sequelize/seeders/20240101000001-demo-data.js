'use strict'

const bcrypt = require('bcryptjs')

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    // ── Admin user ────────────────────────────────────────
    const hashedPassword = await bcrypt.hash('admin123', 10)

    await queryInterface.bulkInsert('users', [
      {
        name:       'Administrador',
        email:      'admin@dentaflow.com',
        password:   hashedPassword,
        role:       'admin',
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        name:       'Dr. Martín Ríos',
        email:      'martin@dentaflow.com',
        password:   await bcrypt.hash('staff123', 10),
        role:       'staff',
        created_at: new Date(),
        updated_at: new Date(),
      },
    ])

    // ── Sample appointments (hoy) ─────────────────────────
    const today = new Date()

    function todayAt(hours, minutes = 0) {
      const d = new Date(today)
      d.setHours(hours, minutes, 0, 0)
      return d
    }

    await queryInterface.bulkInsert('appointments', [
      {
        patient_name:   'María García',
        email:          'maria@gmail.com',
        phone:          '0414-2351987',
        dni:            '30.111.111',
        service:        'Limpieza dental',
        scheduled_date: todayAt(8, 30),
        notes:          null,
        status:         'completed',
        checked_in_at:  todayAt(8, 20),
        service_start_at: todayAt(8, 35),
        completed_at:   todayAt(9, 0),
        created_at:     new Date(),
        updated_at:     new Date(),
      },
      {
        patient_name:   'Carlos López',
        email:          'carlos@gmail.com',
        phone:          '0424-7612340', 
        dni:            '28.222.222',
        service:        'Consulta general',
        scheduled_date: todayAt(9, 0),
        notes:          'Primera consulta',
        status:         'in_service',
        checked_in_at:  todayAt(8, 55),
        service_start_at: todayAt(9, 5),
        completed_at:   null,
        created_at:     new Date(),
        updated_at:     new Date(),
      },
      {
        patient_name:   'Ana Fernández',
        email:          'ana@gmail.com',
        phone:          '0416-5248763',
        dni:            '35.333.333',
        service:        'Tratamiento de caries',
        scheduled_date: todayAt(9, 30),
        notes:          null,
        status:         'checked_in',
        checked_in_at:  todayAt(9, 25),
        service_start_at: null,
        completed_at:   null,
        created_at:     new Date(),
        updated_at:     new Date(),
      },
      {
        patient_name:   'Juan Pérez',
        email:          'juan@gmail.com',
        phone:          '0426-1389045',
        dni:            '33.444.444',
        service:        'Ortodoncia',
        scheduled_date: todayAt(10, 0),
        notes:          'Control mensual brackets',
        status:         'scheduled',
        checked_in_at:  null,
        service_start_at: null,
        completed_at:   null,
        created_at:     new Date(),
        updated_at:     new Date(),
      },
      {
        patient_name:   'Laura Méndez',
        email:          'laura@gmail.com',
        phone:          '0412-9043217', 
        dni:            null,
        service:        'Blanqueamiento',
        scheduled_date: todayAt(10, 30),
        notes:          null,
        status:         'scheduled',
        checked_in_at:  null,
        service_start_at: null,
        completed_at:   null,
        created_at:     new Date(),
        updated_at:     new Date(),
      },
      {
        patient_name:   'Roberto Silva',
        email:          'roberto@gmail.com',
        phone:          '0412-4678932', 
        dni:            '25.666.666',
        service:        'Extracción',
        scheduled_date: todayAt(11, 0),
        notes:          'Muela del juicio',
        status:         'no_show',
        checked_in_at:  null,
        service_start_at: null,
        completed_at:   null,
        created_at:     new Date(),
        updated_at:     new Date(),
      },
    ])
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('appointments', null, {})
    await queryInterface.bulkDelete('users', null, {})
  },
}
