// Check only the configured modifier. No event tap or keyboard input stream.
#include <ApplicationServices/ApplicationServices.h>
#include <IOKit/hidsystem/IOLLEvent.h>
#include <stdio.h>
#include <string.h>
#include <unistd.h>

static CGEventFlags modifier(const char *code) {
    if (!strcmp(code, "MetaRight")) return NX_DEVICERCMDKEYMASK;
    if (!strcmp(code, "AltRight")) return NX_DEVICERALTKEYMASK;
    if (!strcmp(code, "ControlRight")) return NX_DEVICERCTLKEYMASK;
    if (!strcmp(code, "ShiftRight")) return NX_DEVICERSHIFTKEYMASK;
    if (!strcmp(code, "ControlLeft")) return NX_DEVICELCTLKEYMASK;
    if (!strcmp(code, "AltLeft")) return NX_DEVICELALTKEYMASK;
    return 0;
}

#ifdef TEST_MODIFIERS
#include <assert.h>
int main(void) {
    assert(!(modifier("MetaRight") & (kCGEventFlagMaskCommand | NX_DEVICELCMDKEYMASK)));
    assert(modifier("MetaRight") & (NX_DEVICERCMDKEYMASK | NX_DEVICELCMDKEYMASK));
    assert(modifier("AltRight") == NX_DEVICERALTKEYMASK);
    assert(modifier("AltLeft") == NX_DEVICELALTKEYMASK);
    assert(modifier("ControlRight") == NX_DEVICERCTLKEYMASK);
    assert(modifier("ControlLeft") == NX_DEVICELCTLKEYMASK);
    assert(modifier("ShiftRight") == NX_DEVICERSHIFTKEYMASK);
    assert(!modifier("invalid"));
}
#else
int main(int argc, char **argv) {
    CGEventFlags mask = modifier(argc == 2 ? argv[1] : "MetaRight");
    if (!mask) return 2;
    setbuf(stdout, NULL);
    bool previous = false;
    puts("ready");
    while (getppid() != 1) {
        bool down = (CGEventSourceFlagsState(kCGEventSourceStateCombinedSessionState) & mask) != 0;
        if (down != previous) puts(down ? "down" : "up");
        previous = down;
        usleep(16000);
    }
}
#endif
