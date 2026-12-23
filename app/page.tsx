import { getSessionFromCookies } from '@/lib/auth';
import { readDB, toPublicUser } from '@/lib/store';
import { VelvetBoxApp } from '@/components/VelvetBoxApp';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const session = await getSessionFromCookies();
  if (!session) {
    return (
      <VelvetBoxApp
        initialUser={null}
        initialOrders={[]}
        initialManufacturers={[]}
        initialUsers={[]}
        initialActivity={[]}
      />
    );
  }

  const db = readDB();
  const freshUser = db.users.find((u) => u.id === session.id);
  if (!freshUser) {
    return (
      <VelvetBoxApp
        initialUser={null}
        initialOrders={[]}
        initialManufacturers={[]}
        initialUsers={[]}
        initialActivity={[]}
      />
    );
  }

  return (
    <VelvetBoxApp
      initialUser={toPublicUser(freshUser)}
      initialOrders={db.orders}
      initialManufacturers={db.manufacturers}
      initialUsers={db.users.map(toPublicUser)}
      initialActivity={db.activity}
    />
  );
}
