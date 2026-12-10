import Link from 'next/link';
import './globals.css';

export const metadata = {
  title: 'Bus Buddy | Hostel-to-City Bus Planner',
  description: 'Find bus timings from the hostel to the city, railway station and airport, and reserve seats.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="top">
          <div className="wrap bar">
            <div>
              <h1>Bus Buddy</h1>
              <p>Hostel-to-City Bus Planner</p>
            </div>
            <nav>
              <Link href="/">Find a bus</Link>
              <Link href="/bookings">My bookings</Link>
              <Link href="/admin">Admin</Link>
            </nav>
          </div>
          <div className="strip"><i /><i /><i /></div>
        </header>
        <main className="wrap">{children}</main>
        <footer className="wrap foot">Sample timetable for demonstration. Times are in Indian Standard Time.</footer>
      </body>
    </html>
  );
}
