import { registerAlarmHandlers } from './alarm-handler';
import { registerInstallHandlers, registerMessageHandlers } from './message-handler';

registerInstallHandlers();
registerMessageHandlers();
registerAlarmHandlers();
