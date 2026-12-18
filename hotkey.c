// Query only the right Command key. No event stream or keystroke logging.
#include <ApplicationServices/ApplicationServices.h>
#include <Carbon/Carbon.h>
#include <stdio.h>
#include <unistd.h>

int main(void) {
    setbuf(stdout, NULL);
    bool previous = false;
    bool trusted = false;
    while (getppid() != 1) {
        if (!trusted) {
            trusted = CGPreflightListenEventAccess() || AXIsProcessTrusted();
            if (!trusted) {
                puts("permission");
                sleep(2);
                continue;
            }
            puts("ready");
        }
        bool down = CGEventSourceKeyState(kCGEventSourceStateCombinedSessionState,
                                          kVK_RightCommand);
        if (down != previous) puts(down ? "down" : "up");
        previous = down;
        usleep(16000);
    }
}
