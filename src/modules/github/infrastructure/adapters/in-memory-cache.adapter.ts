/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import type { CachePort } from '../../domain/ports/cache.port';

interface CacheEntry<T> {
    value: T;
    expiresAt: number;
}

@Injectable()
export class InMemoryCacheAdapter implements CachePort {
    private readonly store = new Map<string, CacheEntry<unknown>>();

    get<T>(key: string): Promise<T | null> {
        const entry = this.store.get(key);

        if (!entry) {
            return Promise.resolve(null);
        }

        if (Date.now() > entry.expiresAt) {
            this.store.delete(key);
            return Promise.resolve(null);
        }

        return Promise.resolve(entry.value as T);
    }

    set<T>(key: string, value: T, ttlInSeconds: number): Promise<void> {
        const expiresAt = Date.now() + ttlInSeconds * 1000;

        this.store.set(key, {
            value,
            expiresAt,
        });

        return Promise.resolve();
    }
}