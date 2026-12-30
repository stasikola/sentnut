#include <DiskArbitration/DiskArbitration.h>
#include <stdio.h>

// Re-scan on partition events too. An SD reader can stay connected
// while the card inside it changes.
static void changed(DADiskRef disk, void *context) {
    puts("changed");
    fflush(stdout);
}

int main(void) {
    DASessionRef session = DASessionCreate(NULL);
    if (!session) return 1;
    DARegisterDiskAppearedCallback(session, NULL, changed, NULL);
    DARegisterDiskDisappearedCallback(session, NULL, changed, NULL);
    DASessionScheduleWithRunLoop(session, CFRunLoopGetCurrent(), kCFRunLoopDefaultMode);
    CFRunLoopRun();
}
