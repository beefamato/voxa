#include <Carbon/Carbon.h>
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>

static OSStatus key(EventHandlerCallRef next, EventRef event, void *ctx) {
    puts(GetEventKind(event) == kEventHotKeyPressed ? "down" : "up");
    return noErr;
}

static void checkParent(EventLoopTimerRef timer, void *ctx) {
    if (getppid() == 1) exit(0);
}

int main(int argc, char **argv) {
    if (argc != 2) return 1;
    setbuf(stdout, NULL);
    EventTypeSpec events[] = {
        {kEventClassKeyboard, kEventHotKeyPressed},
        {kEventClassKeyboard, kEventHotKeyReleased}
    };
    if (InstallApplicationEventHandler(key, 2, events, NULL, NULL)) return 2;
    EventHotKeyRef ref;
    EventHotKeyID id = {'Voxa', 1};
    if (RegisterEventHotKey(atoi(argv[1]), controlKey | optionKey, id,
                            GetApplicationEventTarget(), 0, &ref)) return 3;
    InstallEventLoopTimer(GetMainEventLoop(), 2, 2, checkParent, NULL, NULL);
    puts("ready");
    RunApplicationEventLoop();
}
