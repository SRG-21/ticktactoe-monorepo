import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

const Home: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
          Tic-Tac-Toe
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400">
          Play against an unbeatable AI or challenge friends online
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Card>
          <h2 className="text-2xl font-semibold mb-4">Single Player</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Challenge our AI with 3 difficulty levels. Features teaching mode and hints!
          </p>
          <Link to="/single-player">
            <Button fullWidth variant="primary">
              Play vs Computer
            </Button>
          </Link>
        </Card>

        <Card>
          <h2 className="text-2xl font-semibold mb-4">Multiplayer</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Play real-time with friends. Create or join a game with a code.
          </p>
          <Link to="/multiplayer">
            <Button fullWidth variant="secondary">
              Play Online
            </Button>
          </Link>
        </Card>
      </div>

      <div className="mt-12 text-center">
        <Link to="/history" className="text-primary-600 hover:underline">
          View Game History
        </Link>
      </div>
    </div>
  );
};

export default Home;
