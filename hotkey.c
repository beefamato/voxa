// Read only the right Command modifier. No event tap or keyboard input stream.
#include <ApplicationServices/ApplicationServices.h>
#include <IOKit/hidsystem/IOLLEvent.h>
#include <stdio.h>
#include <unistd.h>

static bool rightCommand(CGEventFlags flags) {
    return (flags & NX_DEVICERCMDKEYMASK) != 0;
}

#ifdef TEST_MODIFIERS
#include <assert.h>
int main(void) {
    assert(!rightCommand(0));
    assert(!rightCommand(kCGEventFlagMaskCommand | NX_DEVICELCMDKEYMASK));
    assert(rightCommand(kCGEventFlagMaskCommand | NX_DEVICERCMDKEYMASK));
    assert(rightCommand(NX_DEVICERCMDKEYMASK | NX_DEVICELCMDKEYMASK));
}
#else
int main(void) {
    setbuf(stdout, NULL);
    bool previous = false;
    puts("ready");
    while (getppid() != 1) {
        // CGEventSourceKeyState can stay false for modifier-only presses.
        bool down = rightCommand(CGEventSourceFlagsState(kCGEventSourceStateCombinedSessionState));
        if (down != previous) puts(down ? "down" : "up");
        previous = down;
        usleep(16000);
    }
}
#endif
