'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import ResultsTable from '@/components/ResultsTable';
import { toast } from 'sonner';

export default function Home() {
  const [input, setInput] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleScreen = async () => {
    const names = input.trim().split('\n').filter(Boolean);
    if (names.length === 0) return toast.error('Please enter at least one name');

    setLoading(true);
    setResults([]);

    try {
      const res = await fetch('/api/screen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ names }),
      });

      const data = await res.json();
      setResults(data.results);
      toast.success(`Successfully screened ${data.results.length} profile(s)`);
    } catch {
      toast.error('API error — check your XAI key');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-background py-16 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-4">Adverse Media Screening</h1>
        <p className="text-center text-muted-foreground mb-10">
          One name per line · Use (alias) for alternate names
        </p>

        <Card className="p-8">
          <Textarea
            placeholder={`Elon Musk\nTheresa May\nVladimir Putin (Vova Putin)`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-96 font-mono text-sm"
            disabled={loading}
          />

          <Button
            size="lg"
            className="w-full mt-8"
            onClick={handleScreen}
            disabled={loading || !input.trim()}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Screening in progress…
              </>
            ) : (
              'Start Screening'
            )}
          </Button>
        </Card>

        {results.length > 0 && <ResultsTable results={results} />}
      </div>
    </main>
  );
}