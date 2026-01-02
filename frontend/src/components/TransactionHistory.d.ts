import React from 'react';
import { Transaction } from '../types';
interface TransactionHistoryProps {
    transactions: Transaction[];
    loading: boolean;
    pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
    } | null;
    onPageChange: (page: number) => void;
}
export declare const TransactionHistory: React.FC<TransactionHistoryProps>;
export {};
//# sourceMappingURL=TransactionHistory.d.ts.map