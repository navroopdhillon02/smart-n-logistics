// Compatibility layer so imports using the project's import map (e.g. '@/lib/mongodb')
// resolve correctly to the root `lib/mongodb.ts` file.

import connectDB from '../../lib/mongodb';
import '../models/User';
import '../models/Consignment';
import '../models/Service';

export default connectDB;
