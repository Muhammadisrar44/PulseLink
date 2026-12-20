export interface Donor {
  id: number;
  name: string;
  bloodGroup: string;
  city: string;
  available: boolean;
}

export async function loadDonors(): Promise<Donor[]> {
  const res = await fetch('/api/donors');
  if (!res.ok) throw new Error('Failed to load donors');
  return res.json();
}
