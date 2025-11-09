import {
    describe,
    it,
    expect,
    runTests,
    beforeAll,
    afterAll,
    beforeEach,
    afterEach,
} from 'kt-testing-suite-ts';
import { KT } from 'kt-core';
import { KtAeLayers } from '../index';

describe('KtAeLayers Tests', () => {
    it('should be able to create a new instance of KtAeLayers', () => {
        const plugin = new KtAeLayers();
        expect(plugin).toBeInstanceOf(KtAeLayers);
    });
});

runTests();
