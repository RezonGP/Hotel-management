import React, { useState, useEffect } from 'react';
import { 
  collection, 
  onSnapshot, 
  query, 
  where, 
  doc, 
  setDoc, 
  updateDoc, 
  addDoc, 
  serverTimestamp, 
  Timestamp,
  getDoc,
  getDocs,
  orderBy,
  getDocFromServer,
  increment,
  deleteDoc,
  writeBatch
} from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import { 
  Hotel, 
  Users, 
  Calendar, 
  TrendingUp,
  Package,
  ShieldCheck
} from 'lucide-react';
import { format } from 'date-fns';
import { AnimatePresence } from 'motion/react';

// Firebase
import { auth, db, signInWithGoogle, logout } from './firebase';

// Types
import { Room, Booking, Service, DailyStat, OperationType, ServiceItem } from './types';

// Utils
import { handleFirestoreError } from './lib/error-handler';

// UI Components
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { LoginScreen } from './components/ui/LoginScreen';

// Layout Components
import { Header } from './components/layout/Header';
import { MobileNav } from './components/layout/MobileNav';

// View Components
import { RoomsView } from './components/views/RoomsView';
import { ServicesView } from './components/views/ServicesView';
import { CustomersView } from './components/views/CustomersView';
import { HistoryView } from './components/views/HistoryView';
import { UsersManagementView } from './components/views/UsersManagementView';
import { StatisticsView } from './components/views/StatisticsView';

// Modal Components
import { CheckInModal } from './components/bookings/CheckInModal';
import { CheckOutModal } from './components/bookings/CheckOutModal';
import { AddRoomModal } from './components/rooms/AddRoomModal';
import { AddServiceModal } from './components/views/AddServiceModal';

const NAV_ITEMS = [
  { id: 'rooms', label: 'Phòng', icon: <Hotel className="w-4 h-4" /> },
  { id: 'history', label: 'Lịch sử', icon: <Calendar className="w-4 h-4" /> },
  { id: 'stats', label: 'Thống kê', icon: <TrendingUp className="w-4 h-4" />, adminOnly: true },
  { id: 'customers', label: 'Khách hàng', icon: <Users className="w-4 h-4" /> },
  { id: 'services', label: 'Dịch vụ', icon: <Package className="w-4 h-4" /> },
  { id: 'users', label: 'Nhân viên', icon: <ShieldCheck className="w-4 h-4" />, adminOnly: true },
];

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isStaff, setIsStaff] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeBookings, setActiveBookings] = useState<Record<string, Booking>>({});
  const [dailyStats, setDailyStats] = useState<DailyStat | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'rooms' | 'customers' | 'services' | 'history' | 'users' | 'stats'>('rooms');
  
  // Modals
  const [showCheckInModal, setShowCheckInModal] = useState<Room | null>(null);
  const [showCheckOutModal, setShowCheckOutModal] = useState<Booking | null>(null);
  const [showAddRoomModal, setShowAddRoomModal] = useState(false);
  const [showAddServiceModal, setShowAddServiceModal] = useState(false);

  // Auth & Admin Check
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const adminEmails = ["noryx.app@gmail.com"];
        const isDefaultAdmin = u.email && adminEmails.includes(u.email);
        
        try {
          const userDocRef = doc(db, 'users', u.uid);
          const userSnap = await getDoc(userDocRef);
          if (!userSnap.exists()) {
            const initialRole = isDefaultAdmin ? 'admin' : 'pending';
            await setDoc(userDocRef, {
              email: u.email,
              displayName: u.displayName,
              photoURL: u.photoURL,
              role: initialRole,
              createdAt: serverTimestamp()
            });
            setIsAdmin(isDefaultAdmin);
            setIsStaff(isDefaultAdmin);
            setUserRole(initialRole);
          } else {
            const role = userSnap.data().role;
            setUserRole(role);
            setIsAdmin(role === 'admin' || isDefaultAdmin);
            setIsStaff(role === 'admin' || role === 'staff' || isDefaultAdmin);
          }
        } catch (e) {
          console.error("Error checking/creating user doc:", e);
          setIsAdmin(isDefaultAdmin);
        }

        try {
          await getDocFromServer(doc(db, 'test', 'connection'));
        } catch (error) {
          if(error instanceof Error && error.message.includes('the client is offline')) {
            console.error("Please check your Firebase configuration. ");
          }
        }
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Firestore Listeners
  useEffect(() => {
    if (!user) return;

    const unsubRooms = onSnapshot(query(collection(db, 'rooms'), orderBy('name')), (snapshot) => {
      setRooms(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Room)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'rooms'));

    const unsubServices = onSnapshot(query(collection(db, 'services'), orderBy('name')), (snapshot) => {
      setServices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Service)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'services'));

    const unsubAllBookings = onSnapshot(collection(db, 'bookings'), (snapshot) => {
      setBookings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'bookings'));

    const unsubBookings = onSnapshot(query(collection(db, 'bookings'), where('status', '==', 'active')), (snapshot) => {
      const bookingsMap: Record<string, Booking> = {};
      snapshot.docs.forEach(doc => {
        const data = doc.data() as Booking;
        bookingsMap[data.roomId] = { id: doc.id, ...data };
      });
      setActiveBookings(bookingsMap);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'bookings'));

    const today = format(new Date(), 'yyyy-MM-dd');
    const unsubStats = onSnapshot(doc(db, 'daily_stats', today), (doc) => {
      if (doc.exists()) {
        setDailyStats(doc.data() as DailyStat);
      } else {
        setDailyStats({ date: today, totalRevenue: 0, totalBookings: 0 });
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, `daily_stats/${today}`));

    return () => {
      unsubRooms();
      unsubServices();
      unsubAllBookings();
      unsubBookings();
      unsubStats();
    };
  }, [user]);

  // Handlers
  const handleCheckIn = async (roomId: string, customer: any) => {
    try {
      await addDoc(collection(db, 'bookings'), {
        roomId,
        customerName: customer.name,
        customerPhone: customer.phone,
        customerIdCard: customer.idCard,
        checkInTime: serverTimestamp(),
        pricingType: customer.pricingType || 'hourly',
        status: 'active',
        services: [],
        staffId: user?.uid
      }).catch(e => handleFirestoreError(e, OperationType.CREATE, 'bookings'));
      
      await updateDoc(doc(db, 'rooms', roomId), { status: 'occupied' })
        .catch(e => handleFirestoreError(e, OperationType.UPDATE, `rooms/${roomId}`));
      
      const q = query(collection(db, 'customers'), where('idCard', '==', customer.idCard));
      const existing = await getDocs(q).catch(e => {
        handleFirestoreError(e, OperationType.GET, 'customers');
        return null;
      });
      if (existing && existing.empty) {
        await addDoc(collection(db, 'customers'), {
          name: customer.name,
          phone: customer.phone,
          idCard: customer.idCard,
          lastVisit: serverTimestamp()
        }).catch(e => handleFirestoreError(e, OperationType.CREATE, 'customers'));
      } else if (existing) {
        await updateDoc(doc(db, 'customers', existing.docs[0].id), {
          lastVisit: serverTimestamp(),
          phone: customer.phone
        }).catch(e => handleFirestoreError(e, OperationType.UPDATE, `customers/${existing.docs[0].id}`));
      }
      
      setShowCheckInModal(null);
    } catch (error) {
      console.error("Check-in error:", error);
    }
  };

  const handleCheckOut = async (booking: Booking, room: Room, finalServices: ServiceItem[], roomCharge: number, durationValue: number) => {
    try {
      const checkOutTime = new Date();
      const serviceCharge = finalServices.reduce((acc, s) => acc + (s.price * s.quantity), 0);
      const totalAmount = Number(roomCharge || 0) + Number(serviceCharge || 0);

      if (isNaN(totalAmount)) {
        throw new Error("Invalid total amount calculated");
      }

      const batch = writeBatch(db);

      const updateData: any = {
        checkOutTime: Timestamp.fromDate(checkOutTime),
        services: finalServices,
        totalAmount,
        status: 'completed',
        checkOutStaffId: user?.uid
      };

      if (booking.pricingType === 'hourly') updateData.durationHours = durationValue;
      else if (booking.pricingType === 'daily') updateData.durationDays = durationValue;
      else if (booking.pricingType === 'monthly') updateData.durationMonths = durationValue;

      batch.update(doc(db, 'bookings', booking.id), updateData);
      batch.update(doc(db, 'rooms', room.id), { status: 'available' });

      const today = format(new Date(), 'yyyy-MM-dd');
      const statsRef = doc(db, 'daily_stats', today);
      const statsSnap = await getDoc(statsRef).catch(e => handleFirestoreError(e, OperationType.GET, `daily_stats/${today}`));
      
      if (statsSnap && statsSnap.exists()) {
        batch.update(statsRef, {
          totalRevenue: increment(totalAmount),
          totalBookings: increment(1)
        });
      } else {
        batch.set(statsRef, {
          date: today,
          totalRevenue: totalAmount,
          totalBookings: 1
        });
      }

      await batch.commit().catch(e => handleFirestoreError(e, OperationType.WRITE, 'batch-checkout'));

      setShowCheckOutModal(null);
    } catch (error) {
      console.error("Check-out error:", error);
    }
  };

  if (loading) return <LoadingScreen />;
  if (!user) return <LoginScreen onLogin={async () => { await signInWithGoogle(); }} />;

  if (!isStaff && !isAdmin) {
    return (
      <div className="min-h-screen bg-[#FDFCFB] flex flex-col items-center justify-center p-6 text-center space-y-6">
        <div className="w-20 h-20 bg-orange-100 rounded-3xl flex items-center justify-center text-orange-600">
          <ShieldCheck className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-serif font-bold italic">Chờ phê duyệt</h2>
          <p className="text-gray-500 max-w-md">
            Tài khoản của bạn ({user.email}) đã được đăng ký. Vui lòng liên hệ quản trị viên để được cấp quyền truy cập vào hệ thống.
          </p>
        </div>
        <button 
          onClick={logout} 
          className="px-6 py-3 bg-gray-900 text-white rounded-2xl font-medium hover:bg-gray-800 transition-all"
        >
          Đăng xuất
        </button>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#FDFCFB] text-gray-900 font-sans pb-20 md:pb-0">
        <Header 
          user={user} 
          isAdmin={isAdmin} 
          view={view} 
          setView={setView} 
          onLogout={logout} 
          navItems={NAV_ITEMS} 
        />

        <main className="max-w-7xl mx-auto p-6 space-y-8">
          {view === 'rooms' && (
            <RoomsView 
              rooms={rooms} 
              activeBookings={activeBookings} 
              dailyStats={dailyStats} 
              isAdmin={isAdmin} 
              onCheckIn={setShowCheckInModal} 
              onCheckOut={setShowCheckOutModal} 
              onAddRoom={() => setShowAddRoomModal(true)}
            />
          )}

          {view === 'services' && (
            <ServicesView 
              services={services} 
              isAdmin={isAdmin} 
              onAdd={() => setShowAddServiceModal(true)} 
              onDelete={async (id) => await deleteDoc(doc(db, 'services', id)).catch(e => handleFirestoreError(e, OperationType.DELETE, `services/${id}`))}
            />
          )}

          {view === 'customers' && <CustomersView />}
          {view === 'history' && <HistoryView rooms={rooms} bookings={bookings} />}
          {view === 'users' && isAdmin && <UsersManagementView />}
          {view === 'stats' && isAdmin && <StatisticsView bookings={bookings} />}
        </main>

        <MobileNav 
          view={view} 
          setView={setView} 
          isAdmin={isAdmin} 
          navItems={NAV_ITEMS} 
        />

        <AnimatePresence>
          {showCheckInModal && (
            <CheckInModal 
              room={showCheckInModal} 
              onClose={() => setShowCheckInModal(null)} 
              onSubmit={handleCheckIn} 
            />
          )}
          {showCheckOutModal && (
            <CheckOutModal 
              booking={showCheckOutModal} 
              room={rooms.find(r => r.id === showCheckOutModal.roomId)!} 
              availableServices={services}
              onClose={() => setShowCheckOutModal(null)} 
              onSubmit={handleCheckOut} 
            />
          )}
          {showAddRoomModal && (
            <AddRoomModal 
              onClose={() => setShowAddRoomModal(false)} 
              onSubmit={async (n, t, p) => { 
                await addDoc(collection(db, 'rooms'), { name: n, type: t, prices: p, status: 'available' })
                  .catch(e => handleFirestoreError(e, OperationType.CREATE, 'rooms')); 
                setShowAddRoomModal(false); 
              }} 
            />
          )}
          {showAddServiceModal && (
            <AddServiceModal 
              onClose={() => setShowAddServiceModal(false)} 
              onSubmit={async (n, p) => { 
                await addDoc(collection(db, 'services'), { name: n, price: p })
                  .catch(e => handleFirestoreError(e, OperationType.CREATE, 'services')); 
                setShowAddServiceModal(false); 
              }} 
            />
          )}
        </AnimatePresence>
      </div>
    </ErrorBoundary>
  );
}