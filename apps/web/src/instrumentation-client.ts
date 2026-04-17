// This file is normally used for setting up analytics and other
// services that require one-time initialization on the client.

import { initInstrumentationClient } from '@/layers/app/lib/instrumentation-client-init';

void initInstrumentationClient();
