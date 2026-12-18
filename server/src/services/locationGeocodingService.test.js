import assert from 'node:assert/strict';
import test, { mock } from 'node:test';
import {
  findPublicServiceAreaMapCenter,
  reverseGeocodeWorkplaceLocation,
  searchWorkplaceLocations,
} from './locationGeocodingService.js';

test('location search identifies Beautivo and returns normalized place suggestions', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async (url, options) => {
    const requestUrl = new URL(url);
    assert.equal(requestUrl.pathname, '/search');
    assert.equal(requestUrl.searchParams.get('q'), 'Kigali salon');
    assert.match(options.headers['User-Agent'], /^Beautivo\/1\.0 \(/);
    return {
      ok: true,
      json: async () => [
        {
          osm_type: 'way',
          osm_id: 123,
          display_name: 'Example Salon, Kigali',
          lat: '-1.95',
          lon: '30.06',
        },
        { display_name: 'Missing coordinates', lat: null, lon: null },
      ],
    };
  });

  try {
    assert.deepEqual(await searchWorkplaceLocations('Kigali salon'), [
      {
        id: 'way-123',
        name: 'Example Salon, Kigali',
        latitude: -1.95,
        longitude: 30.06,
      },
    ]);
  } finally {
    fetchMock.mock.restore();
  }
});

test('reverse geocoding returns a readable address for the selected coordinates', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async (url) => {
    const requestUrl = new URL(url);
    assert.equal(requestUrl.pathname, '/reverse');
    assert.equal(requestUrl.searchParams.get('lat'), '-1.95');
    assert.equal(requestUrl.searchParams.get('lon'), '30.06');
    return {
      ok: true,
      json: async () => ({ display_name: 'Kigali, Rwanda' }),
    };
  });

  try {
    assert.deepEqual(await reverseGeocodeWorkplaceLocation(-1.95, 30.06), {
      address: 'Kigali, Rwanda',
    });
  } finally {
    fetchMock.mock.restore();
  }
});

test('public service-area map centers are cached without a worker pin', async () => {
  let requestCount = 0;
  const fetchMock = mock.method(globalThis, 'fetch', async () => {
    requestCount += 1;
    return {
      ok: true,
      json: async () => [{
        osm_type: 'relation',
        osm_id: 456,
        display_name: 'Kicukiro, Kigali',
        lat: '-1.98',
        lon: '30.11',
      }],
    };
  });

  try {
    const firstCenter = await findPublicServiceAreaMapCenter('Public area map test');
    const cachedCenter = await findPublicServiceAreaMapCenter(' PUBLIC AREA MAP TEST ');
    assert.deepEqual(firstCenter, { latitude: -1.98, longitude: 30.11 });
    assert.deepEqual(cachedCenter, firstCenter);
    assert.equal(requestCount, 1);
  } finally {
    fetchMock.mock.restore();
  }
});
