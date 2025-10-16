import React, { useState, useEffect } from 'react';
import { Calendar, Card, Typography, Timeline, DatePicker } from 'antd';
import { ClockCircleOutlined, UserOutlined, CheckCircleOutlined } from '@ant-design/icons';
import moment from 'moment';
import 'moment/locale/es';

moment.locale('es');

const { Title } = Typography;


const getCountForDate = (date, countsByDate) => {
  const d = date.format('YYYY-MM-DD');
  return countsByDate[d] || 0;
};

const dateCellRender = (date, countsByDate) => {
  const count = getCountForDate(date, countsByDate);
  if (count > 0) {
    return (
      <div style={{ textAlign: 'center', fontSize: 14, color: '#1890ff', fontWeight: 'bold', background: '#e6f7ff', marginTop: 16 }}>
        {count} cita{count > 1 ? 's' : ''}
      </div>
    );
  }
  return null;
};

const AgendaPage = () => {
  const [countsByDate, setCountsByDate] = useState({});
  const [appointments, setAppointments] = useState([]);
  const [selectedDate, setSelectedDate] = useState(() => moment());

  useEffect(() => {
    // Aquí se obtiene el historial de citas del backend
    const fetchAppointments = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:9000'}/api/history`);
        if (response.ok) {
          const data = await response.json();
          setAppointments(data || []);
          // Agrupar por fecha (ignorando hora)
          const counts = {};
          (data || []).forEach(app => {
            // Ajusta el campo de fecha según tu modelo, aquí se asume 'date'
            const dateStr = app.date ? moment(app.date).format('YYYY-MM-DD') : null;
            if (dateStr) {
              counts[dateStr] = (counts[dateStr] || 0) + 1;
            }
          });
          setCountsByDate(counts);
        }
      } catch (err) {
        console.error('Error obteniendo historial de citas:', err);
      }
    };
    fetchAppointments();
  }, []);

  const onPanelChange = (value, mode) => {
    setSelectedDate(value);
    console.log(value.format('YYYY-MM-DD'), mode);
  };

  // Cambiar el día desde el filtro
  const handleDateChange = (date) => {
    if (date) setSelectedDate(date);
  };

  // Render personalizado para pasar countsByDate
  const customDateCellRender = (date) => dateCellRender(date, countsByDate);

  // Filtrar citas para el día seleccionado
  const appointmentsForSelectedDate = appointments.filter(app => {
    const appDate = app.date ? moment(app.date).format('YYYY-MM-DD') : null;
    return appDate === selectedDate.format('YYYY-MM-DD');
  });

  return (
    <div style={{ padding: 24 }}>
      <Card style={{ width: '100%', maxWidth: 1100, margin: '-25px auto', boxShadow: '0 2px 8px #f0f1f2' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 24 }}>
          <Title level={2} style={{ margin: 0, textAlign: 'center' }}>Agenda de Citas</Title>
        </div>
        <Calendar onPanelChange={onPanelChange} dateCellRender={customDateCellRender} />
        {/* Texto y timeline debajo del calendario */}
        <div style={{ marginTop: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, marginBottom: 24 }}>
            <DatePicker
              value={selectedDate}
              onChange={handleDateChange}
              format="DD/MM/YYYY"
              allowClear={false}
              inputReadOnly
              size="large"
              style={{ minWidth: 180 }}
              popupClassName="ant-picker-dropdown"
            />
            <Title level={4} style={{ margin: 0, textAlign: 'center', color: '#1890ff' }}>
              Citas para el {selectedDate.format('DD [de] MMMM [de] YYYY')}
            </Title>
          </div>
          {appointmentsForSelectedDate.length === 0 ? (
            <div style={{ textAlign: 'center', color: '#999', marginBottom: 24 }}>
              No hay citas para este día
            </div>
          ) : (
            <Timeline
              mode="left"
              style={{ background: '#fafcff', borderRadius: 8, padding: "25px 0 0 100px" }}
            >
              {appointmentsForSelectedDate.map((app, idx) => {
                const isCompleted = app.completed === true || app.status === 'completado' || app.status === true;
                return (
                  <Timeline.Item
                    key={app._id || idx}
                    color={isCompleted ? "#52c41a" : "#1890ff"}
                    dot={isCompleted ? <CheckCircleOutlined style={{ fontSize: '18px', color: '#52c41a' }} /> : <ClockCircleOutlined style={{ fontSize: '16px' }} />}
                  >
                    <div style={{ padding: 8 }}>
                      <div style={{ fontWeight: 'bold', fontSize: 16, color: '#222' }}>
                        <UserOutlined style={{ marginRight: 6, color: '#1890ff' }} />
                        {app.petName || 'Mascota'}
                        <span style={{ color: '#888', fontWeight: 'normal', marginLeft: 8 }}>
                          {app.ownerName ? `— ${app.ownerName}` : ''}
                        </span>
                      </div>
                      <div style={{ color: '#666', fontSize: 14, marginBottom: 4 }}>
                        <ClockCircleOutlined style={{ marginRight: 4 }} />
                        {moment(app.date).format('HH:mm')}
                      </div>
                      {app.status && (
                        <div style={{ fontSize: 13, marginBottom: 2 }}>
                          <strong>Estado:</strong> <span style={{ color: app.status === 'completado' ? '#52c41a' : '#faad14' }}>{app.status}</span>
                        </div>
                      )}
                      {app.phone && (
                        <div style={{ fontSize: 13, marginBottom: 2 }}>
                          <strong>Teléfono:</strong> {app.phone}
                        </div>
                      )}
                      {app.email && (
                        <div style={{ fontSize: 13, marginBottom: 2 }}>
                          <strong>Email:</strong> {app.email}
                        </div>
                      )}
                      {app.weight && (
                        <div style={{ fontSize: 13, marginBottom: 2 }}>
                          <strong>Peso:</strong> {app.weight} lb
                        </div>
                      )}
                      {app.medication && (
                        <div style={{ fontSize: 13, marginBottom: 2 }}>
                          <strong>Motivo:</strong> {app.medication}
                        </div>
                      )}
                      {app.reason && <div style={{ fontSize: 13, marginBottom: 2 }}><strong>Motivo:</strong> {app.reason}</div>}
                      {app.notes && <div style={{ fontSize: 13, color: '#555' }}><strong>Notas:</strong> {app.notes}</div>}
                    </div>
                  </Timeline.Item>
                );
              })}
            </Timeline>
          )}
        </div>
      </Card>
    </div>
  );
};

export default AgendaPage;