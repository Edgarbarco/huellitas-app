import React, { useEffect, useState, useCallback, useRef } from "react";
import { 
  Table, 
  Button, 
  Popconfirm, 
  message, 
  Typography, 
  Card, 
  Input,
  notification,
  Space,
  Tag,
  Badge,
  Tooltip,
  Drawer,
  List,
  Empty
} from "antd";
import { 
  MailOutlined, 
  SearchOutlined, 
  DeleteOutlined,
  PhoneOutlined,
  UserOutlined,
  CheckCircleOutlined,
  BellOutlined,
  SyncOutlined,
  ClockCircleOutlined
} from "@ant-design/icons";
import { useNotifications } from "../contexts/NotificationContext";

const { Title, Text } = Typography;

const ContactsAdmin = () => {
  const [contacts, setContacts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [lastContactCount, setLastContactCount] = useState(0);
  const [lastCheckTime, setLastCheckTime] = useState(new Date());
  const [nextCheckIn, setNextCheckIn] = useState(60);
  const [notificationDrawerOpen, setNotificationDrawerOpen] = useState(false);
  
  const { notifications, unreadCount, markAsRead, deleteNotification } = useNotifications();

  const [api, contextHolder] = notification.useNotification();
  
  const notifiedContactsRef = useRef(new Set());

  const showAutoNotification = useCallback((contact) => {
    if (notifiedContactsRef.current.has(contact._id)) {
      return;
    }
    notifiedContactsRef.current.add(contact._id);

    // NOTIFICACIÓN CON BARRA DE PROGRESO
    api.success({
      message: '🎉 Nuevo Contacto Registrado',
      description: (
        <div>
          <Text strong>{contact.nombre} {contact.apellido}</Text>
          <br />
          <Text type="secondary">{contact.correo}</Text>
          <br />
          <Text type="secondary">{contact.numero}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>
            Registrado: {new Date(contact.createdAt).toLocaleString('es-GT')}
          </Text>
        </div>
      ),
      placement: 'topRight',
      duration: 8,
      showProgress: true,        // <- BARRA DE PROGRESO
      pauseOnHover: true,         // <- PAUSA AL PASAR MOUSE
      icon: <CheckCircleOutlined style={{ color: '#52c41a' }} />,
      btn: (
        <Button type="primary" size="small" onClick={() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          api.destroy();
        }}>
          Ver Detalles
        </Button>
      ),
    });

    // Sonido de notificación
    try {
      const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZSA0PVqzo7KdUEwlFnN/yvmshBTKG0vLSgjMGHW/A7+OZRwwPV6rn66hVFQlEnN/zvmwhBTKF0/PSgjMGHm+/7+OZRw0PVqvo66hVFApFnN/yvmwhBTKF0vPSgjMGHW6/7+OZRw0PVqzn66hVFApEnODz');
      audio.volume = 0.5;
      audio.play().catch(e => console.log('Audio no disponible'));
    } catch (e) {
      console.log('Sonido no disponible');
    }

    console.log('🔔 Notificación mostrada para:', contact.nombre, contact.apellido);
  }, [api]);

  const fetchContacts = useCallback(async (showLoading = false) => {
    if (showLoading) setLoading(true);
    
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/contacto`);
      const data = await res.json();
      
      if (data.success) {
        const newContacts = data.contacts;
        
        // DETECTAR NUEVOS CONTACTOS Y MOSTRAR NOTIFICACIÓN
        if (lastContactCount > 0 && newContacts.length > lastContactCount) {
          const difference = newContacts.length - lastContactCount;
          console.log(`🔔 ${difference} nuevo(s) contacto(s) detectado(s)`);
          
          const newContactsAdded = newContacts.slice(0, difference);
          
          // AQUÍ SE DISPARA LA NOTIFICACIÓN AUTOMÁTICAMENTE
          newContactsAdded.forEach(contact => {
            showAutoNotification(contact);
          });
        }
        
        setContacts(newContacts);
        setFiltered(newContacts);
        setLastContactCount(newContacts.length);
        setLastCheckTime(new Date());
        
        console.log('✅ Contactos actualizados:', newContacts.length);
      } else {
        message.error("Error al obtener contactos");
      }
    } catch (err) {
      console.error('❌ Error al obtener contactos:', err);
      message.error("Error de conexión");
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [lastContactCount, showAutoNotification]);

  // POLLING CADA 60 SEGUNDOS (1 MINUTO)
  useEffect(() => {
    console.log('🚀 Iniciando sistema de polling cada 1 minuto');
    fetchContacts(true);

    const countdownInterval = setInterval(() => {
      setNextCheckIn(prev => {
        if (prev <= 1) return 60;
        return prev - 1;
      });
    }, 1000);

    const pollingInterval = setInterval(() => {
      console.log('🔍 [POLLING] Verificando nuevos contactos...');
      fetchContacts(false);
      setNextCheckIn(60);
    }, 60000);

    return () => {
      clearInterval(pollingInterval);
      clearInterval(countdownInterval);
      console.log('🛑 Sistema de polling detenido');
    };
  }, [fetchContacts]);

  useEffect(() => {
    const term = search.toLowerCase();
    const filteredData = Array.isArray(contacts)
      ? contacts.filter(c =>
          c.nombre?.toLowerCase().includes(term) ||
          c.apellido?.toLowerCase().includes(term) ||
          c.correo?.toLowerCase().includes(term)
        )
      : [];
    setFiltered(filteredData);
  }, [search, contacts]);

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/contacto/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        message.success("Contacto eliminado exitosamente");
        notifiedContactsRef.current.delete(id);
        fetchContacts(false);
      } else {
        message.error("No se pudo eliminar");
      }
    } catch (err) {
      message.error("Error de conexión");
    }
  };

  const handleManualRefresh = () => {
    message.info('Actualizando contactos...');
    fetchContacts(true);
    setNextCheckIn(60);
  };

  const handleNotificationClick = (notif) => {
    if (!notif.isRead) {
      markAsRead(notif._id);
    }
  };

  const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));

    if (diffInMinutes < 1) return 'Ahora mismo';
    if (diffInMinutes < 60) return `Hace ${diffInMinutes} min`;

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `Hace ${diffInHours}h`;

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `Hace ${diffInDays}d`;

    return date.toLocaleDateString('es-GT');
  };

  const columns = [
    {
      title: "Nombre Completo",
      key: "nombreCompleto",
      render: (_, record) => (
        <Space>
          <UserOutlined />
          <Text strong>{record.nombre} {record.apellido}</Text>
        </Space>
      ),
    },
    {
      title: "Correo",
      dataIndex: "correo",
      key: "correo",
      render: (correo) => (
        <Space>
          <MailOutlined style={{ color: '#1890ff' }} />
          <Text copyable>{correo}</Text>
        </Space>
      ),
    },
    {
      title: "Teléfono",
      dataIndex: "numero",
      key: "numero",
      render: (numero) => (
        <Space>
          <PhoneOutlined style={{ color: '#52c41a' }} />
          <Text copyable>{numero}</Text>
        </Space>
      ),
    },
    {
      title: "Motivo",
      dataIndex: "descripcion",
      key: "descripcion",
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <Text ellipsis>{text}</Text>
        </Tooltip>
      ),
    },
    {
      title: "Fecha",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => {
        const formattedDate = new Date(date).toLocaleString('es-GT', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
        return <Text type="secondary">{formattedDate}</Text>;
      },
      sorter: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    },
    {
      title: "Estado",
      key: "estado",
      render: () => <Tag color="orange">Pendiente</Tag>,
    },
    {
      title: "Acciones",
      key: "acciones",
      fixed: 'right',
      width: 200,
      render: (_, record) => (
        <Space>
          <Button 
            type="primary" 
            size="small"
            icon={<MailOutlined />}
            onClick={() => {
              message.info(`Preparando respuesta para ${record.nombre}`);
            }}
          >
            Responder
          </Button>
          <Popconfirm
            title="¿Eliminar este contacto?"
            description="Esta acción no se puede deshacer"
            onConfirm={() => handleDelete(record._id)}
            okText="Sí, eliminar"
            cancelText="Cancelar"
            okButtonProps={{ danger: true }}
          >
            <Button danger icon={<DeleteOutlined />} size="small" />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const todayContacts = contacts.filter(c => {
    const today = new Date().toDateString();
    const contactDate = new Date(c.createdAt).toDateString();
    return today === contactDate;
  });

  return (
    <>
      {/* IMPORTANTE: contextHolder para las notificaciones */}
      {contextHolder}
      
      <div style={{ padding: '24px', background: '#f0f2f5', minHeight: '100vh' }}>
        <Card
          style={{
            maxWidth: 950,
            margin: "0 auto",
            borderRadius: 12,
            boxShadow: "0 2px 12px rgba(0,0,0,0.08)"
          }}
        >
          {/* Header con estadísticas */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: 24 
          }}>
            <Space direction="vertical" size={0}>
              <Title level={2} style={{ margin: 0 }}>
                Administrar Contactos
              </Title>
              <Space>
                <Text type="secondary">
                  Sistema de verificación automática ✅
                </Text>
                <Tag icon={<ClockCircleOutlined />} color="processing">
                  Próxima revisión en {nextCheckIn}s
                </Tag>
              </Space>
            </Space>
            
            <Space>
              <Tooltip title="Última actualización">
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {lastCheckTime.toLocaleTimeString('es-GT')}
                </Text>
              </Tooltip>
              
              <Button 
                icon={<SyncOutlined spin={loading} />}
                onClick={handleManualRefresh}
                disabled={loading}
              >
                Refrescar Ahora
              </Button>
              
              <Badge count={unreadCount} overflowCount={99}>
                <Button 
                  icon={<BellOutlined />} 
                  size="large"
                  onClick={() => setNotificationDrawerOpen(true)}
                >
                  Notificaciones
                </Button>
              </Badge>
            </Space>
          </div>

          {/* Estadísticas */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 16,
            marginBottom: 24 
          }}>
            <Card size="small" style={{ textAlign: 'center' }}>
              <Text type="secondary">Total Contactos</Text>
              <Title level={3} style={{ margin: '8px 0' }}>{contacts.length}</Title>
            </Card>
            <Card size="small" style={{ textAlign: 'center' }}>
              <Text type="secondary">Pendientes</Text>
              <Title level={3} style={{ margin: '8px 0', color: '#faad14' }}>
                {contacts.length}
              </Title>
            </Card>
            <Card size="small" style={{ textAlign: 'center' }}>
              <Text type="secondary">Hoy</Text>
              <Title level={3} style={{ margin: '8px 0', color: '#52c41a' }}>
                {todayContacts.length}
              </Title>
            </Card>
          </div>

          {/* Banner informativo */}
          <Card 
            size="small" 
            style={{ 
              marginBottom: 24, 
              background: '#e6f7ff', 
              borderColor: '#91d5ff' 
            }}
          >
            <Space>
              <ClockCircleOutlined style={{ color: '#1890ff' }} />
              <Text>
                <Text strong>Modo Polling Activo:</Text> El sistema verifica automáticamente cada 1 minuto si hay nuevos contactos.
                Si llega un contacto a las 10:58, te notificará a las 10:59.
              </Text>
            </Space>
          </Card>

          {/* Buscador */}
          <Input
            prefix={<SearchOutlined />}
            placeholder="Buscar por nombre, apellido o correo..."
            style={{ marginBottom: 24, maxWidth: 400 }}
            size="large"
            value={search}
            onChange={e => setSearch(e.target.value)}
            allowClear
          />

          {/* Tabla de contactos */}
          <Table
            dataSource={filtered}
            columns={columns}
            rowKey="_id"
            loading={loading}
            pagination={{ 
              pageSize: 10, 
              showSizeChanger: true,
              showTotal: (total) => `Total: ${total} contactos`,
            }}
            bordered
            scroll={{ x: 1200 }}
          />
        </Card>
      </div>

      {/* Panel lateral de Notificaciones */}
      <Drawer
        title="Notificaciones del Sistema"
        placement="right"
        onClose={() => setNotificationDrawerOpen(false)}
        open={notificationDrawerOpen}
        width={450}
      >
        {notifications.length === 0 ? (
          <Empty
            description="No hay notificaciones"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        ) : (
          <List
            dataSource={notifications}
            renderItem={(notif) => (
              <List.Item
                style={{
                  cursor: 'pointer',
                  background: notif.isRead ? '#fafafa' : '#fff',
                  padding: '12px',
                  marginBottom: '8px',
                  borderRadius: '8px',
                  border: notif.isRead ? '1px solid #f0f0f0' : '1px solid #1890ff'
                }}
                onClick={() => handleNotificationClick(notif)}
                actions={[
                  <Button
                    key="delete"
                    type="text"
                    danger
                    size="small"
                    icon={<DeleteOutlined />}
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNotification(notif._id);
                    }}
                  />
                ]}
              >
                <List.Item.Meta
                  avatar={
                    notif.type === 'contact_received' ? (
                      <CheckCircleOutlined style={{ fontSize: 24, color: '#52c41a' }} />
                    ) : (
                      <BellOutlined style={{ fontSize: 24, color: '#1890ff' }} />
                    )
                  }
                  title={
                    <Space>
                      <Text strong>{notif.title}</Text>
                      {!notif.isRead && (
                        <Badge status="processing" />
                      )}
                    </Space>
                  }
                  description={
                    <div>
                      <Text style={{ fontSize: 13 }}>{notif.message}</Text>
                      <br />
                      <Text type="secondary" style={{ fontSize: 11 }}>
                        {formatRelativeTime(notif.createdAt)}
                      </Text>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Drawer>
    </>
  );
};

export default ContactsAdmin;