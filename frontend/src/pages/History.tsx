import React from 'react';
import { Card } from '../components/ui/Card';

const History: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Game History</h1>
      <Card>
        <p className="text-gray-600 dark:text-gray-400">
          View your past games, statistics, and replays here.
        </p>
        {/* TODO: Implement game history table, filters, and replay viewer */}
      </Card>
    </div>
  );
};

export default History;
