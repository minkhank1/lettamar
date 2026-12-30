        // Helper function to parse PHP links to direct .m3u8 URLs for video tag loading
        function parseToDirectStreamUrl(urlStr) {
            if (!urlStr || typeof urlStr !== 'string') return urlStr;
            let playbackUrl = urlStr.trim();
            try {
                const urlObj = new URL(playbackUrl);
                const idParam = urlObj.searchParams.get("id");
                if (idParam) {
                    let folder = idParam.replace(/[0-9]/g, '');
                    if (idParam.includes("mmnew")) folder = "mmnew";
                    else if (idParam.includes("mmold")) folder = "mmold";
                    else if (idParam.includes("mmsolo")) folder = "mmsolo";
                    else if (idParam.includes("mmasia")) folder = "mmasia";
                    else if (idParam.includes("khoe")) folder = "khoe";
                    else if (idParam.includes("aoe")) folder = "aoe";
                    else if (idParam.includes("zoo")) folder = "zoo";
                    else if (idParam.includes("anty")) folder = "anty";
                    else if (idParam.includes("bigo")) folder = "bigo";

                    playbackUrl = `https://${urlObj.hostname}/${folder}/${idParam}/${idParam}.m3u8`;
                }
            } catch (e) {}
            return playbackUrl;
        }

        // API Endpoint Decoders / Base64 Helpers
        const decodeApiEndpoint = (encodedStr) => {
            try {
                return atob(encodedStr);
            } catch (e) {
                console.error("Base64 decoding failed:", e);
                return "";
            }
        };

        // Helper for generating ranges concisely
        const range = (prefix, start, end) =>
            Array.from({ length: end - start + 1 }, (_, i) => `${prefix}${start + i}`);

        // Updated Category Configs
        const categoryConfigs = {
            "B-MYANMAR": {
                type: "generated", icon: "fa-film",
                generator: () => {
                    const links = [];
                    for (let i = 1; i <= 8; i++) {
                        links.push(`https://ssh.joegyi.uk/myanmar-ssh.php?id=123myanmar${i}`);
                    }
                    return links;
                }
            },
            "B-CHINA": {
                type: "generated", icon: "fa-dragon",
                generator: () => [
                    ...[152, 180, 235, 237, 238, 244, 250, 256].map(id => `https://ssh.joegyi.uk/freetwo-ssh.php?id=123freetwo${id}`),
                    ...Array.from({ length: 59 }, (_, i) => `https://ssh.joegyi.uk/china-ssh.php?id=123china${i + 1}`)
                ]
            },
            "B-SHORT1": {
                type: "generated", icon: "fa-bolt",
                generator: () => {
                    const links = ["https://ssh.joegyi.uk/short-ssh.php?id=innsat000"];
                    for (let i = 1; i <= 345; i++) {
                        links.push(`https://ssh.joegyi.uk/freetwo-ssh.php?id=123freetwo${i}`);
                    }
                    for (let i = 1; i <= 558; i++) {
                        links.push(`https://ssh.joegyi.uk/short-ssh.php?id=123short${i}`);
                    }
                    return links;
                }
            },
            "B-LONG": {
                type: "generated", icon: "fa-video",
                generator: () => [
                    218,
                    ...Array.from({ length: 9 }, (_, i) => i + 236),
                    ...Array.from({ length: 390 }, (_, i) => i + 1)
                        .filter(n => n !== 75 && n !== 218 && (n < 236 || n > 244) && n !== 299 && n !== 356)
                ].map(id => `https://joegyi.uk/long.php?id=123long${id}`)
            },
            "B-BOY": {
                type: "generated", icon: "fa-user-ninja",
                generator: () => Array.from({ length: 42 }, (_, i) => `https://joegyi.uk/babyboy.php?id=123btb${i + 1}`)
            },
            "B-SOLO": {
                type: "generated", icon: "fa-user",
                generator: () => Array.from({ length: 75 }, (_, i) => `https://ssh.joegyi.uk/solo-ssh.php?id=123freesatpatpya${i + 1}`)
            },
            "B-SHORT2": {
                type: "generated", icon: "fa-play-circle",
                generator: () => {
                    const links = [];
                    for (let i = 1; i <= 4970; i++) {
                        links.push(`https://ssh.joegyi.uk/freeone-ssh.php?id=123freeone${i}`);
                    }
                    for (let i = 1; i <= 950; i++) {
                        links.push(`https://ssh.joegyi.uk/shorttwo-ssh.php?id=123shorttwo${i}`);
                    }
                    return links;
                }
            },
            
            "MYANMAR HM": {
                type: "generated", icon: "fa-crown",
                generator: () => {
                    const baseUrl = "https://video.moenatmin.uk/mmnew-apk.php?id=";
                    return [
                        ...range("31mmnew", 1, 202),
                        ...range("30mmnew", 1, 239),
                        ...range("29mmnew", 100, 235),
                        ...range("28mmnew", 1, 121),
                        ...range("27mmnew", 1, 138),
                        ...range("26mmnew", 1, 133),
                        ...range("25mmnew", 1, 121),
                        ...range("24mmnew", 1, 170),
                        ...range("23mmnew", 1, 36),
                        ...range("22mmnew", 1, 189),
                        ...range("21mmnew", 1, 79),
                        ...range("20mmnew", 1, 59),
                        ...range("9mmnew", 1, 48),
                        ...range("8mmnew", 1, 40),
                        ...range("7mmnew", 1, 153),
                        ...range("6mmnew", 1, 68),
                        ...range("5mmnew", 1, 105),
                        ...range("4mmnew", 1, 67),
                        ...range("3mmnew", 1, 73),
                        ...range("2mmnew", 1, 112),
                        ...range("1mmnew", 1, 114),
                        ...range("mmnew", 2, 1308)
                    ].map(id => baseUrl + id);
                }
            },
            "MYANMAR OLD": {
                type: "generated", icon: "fa-clock-rotate-left",
                generator: () => {
                    const baseUrl = "https://video.moenatmin.uk/mmold-apk.php?id=";
                    return [
                        ...range("mmold", 1, 2674),
                        ...range("123mmold", 1, 3914)
                    ].map(id => baseUrl + id);
                }
            },
            "MYANMAR SOLO": {
                type: "generated", icon: "fa-star",
                generator: () => {
                    const baseUrl = "https://video.moenatmin.uk/mmsolo-apk.php?id=";
                    return [
                        ...range("14mmsolo", 1, 39),
                        ...range("13mmsolo", 1, 109),
                        ...range("12mmsolo", 1, 106),
                        ...range("11mmsolo", 1, 68),
                        ...range("10mmsolo", 1, 49),
                        ...range("9mmsolo", 1, 34),
                        ...range("8mmsolo", 1, 79),
                        ...range("7mmsolo", 1, 83),
                        ...range("6mmsolo", 1, 32),
                        ...range("5mmsolo", 1, 47),
                        ...range("2mmsolo", 1, 83),
                        ...range("1mmsolo", 1, 99),
                        ...range("mmsolo", 1, 1861)
                    ].map(id => baseUrl + id);
                }
            },
            "ASIA SOLO": {
                type: "generated", icon: "fa-earth-asia",
                generator: () => {
                    const baseUrl = "https://video.moenatmin.uk/mmasia-apk.php?id=";
                    return [
                        ...range("asiasolo", 2, 10),
                        ...range("mmasia", 1, 1770)
                    ].map(id => baseUrl + id);
                }
            },
            "MYA MYA": {
                type: "generated", icon: "fa-gem",
                generator: () => {
                    const baseUrl = "https://video.moenatmin.uk/myamya-apk.php?id=";
                    return [
                        "myamya0001",
                        ...range("001mya", 1, 3),
                        "4mmnew43",
                        "myamya1000",
                        ...range("myamya", 1, 147)
                    ].map(id => baseUrl + id);
                }
            },
            "MYANMAR STORY": {
                type: "generated", icon: "fa-book-open",
                generator: () => [
                    "https://video.moenatmin.uk/story-apk.php?id=a-sar-htoe-kar-ma-1",
                    "https://video.moenatmin.uk/story-apk.php?id=a-sar-htoe-kar-ma-2",
                    "https://video.moenatmin.uk/story-apk.php?id=a-sar-htoe-kar-ma-3",
                    "https://video.moenatmin.uk/story-apk.php?id=a-sar-htoe-kar-ma-4",
                    "https://video.moenatmin.uk/story-apk.php?id=a-sar-htoe-kar-ma-5"
                ]
            },
            "MYANMAR CAM": {
                type: "generated", icon: "fa-video",
                generator: () => {
                    const baseUrl = "https://video.moenatmin.uk/khoe-apk.php?id=";
                    return [
                        ...range("12khoe", 1, 18),
                        ...range("11khoe", 1, 30),
                        ...range("10khoe", 1, 12),
                        "123rgyi",
                        ...range("8khoe", 1, 9),
                        "7khoe",
                        ...range("5khoe", 1, 8),
                        ...range("4khoe", 1, 16),
                        ...range("3khoe", 1, 3),
                        ...range("2khoe", 1, 29),
                        "1khoe15",
                        ...range("1khoe", 2, 14),
                        "1khoe1",
                        ...range("khoe", 1, 868)
                    ].map(id => baseUrl + id);
                }
            },
            "MYANMAR OAE": {
                type: "generated", icon: "fa-film",
                generator: () => Array.from(
                    { length: 1207 },
                    (_, i) => `https://video.moenatmin.uk/aoe-apk.php?id=123aoe${i + 1}`
                )
            },
            "ANI": {
                type: "generated", icon: "fa-paw",
                generator: () => {
                    const baseUrl = "https://video.moenatmin.uk/zoo-apk.php?id=";
                    return [
                        ...range("1zoo", 1, 200),
                        ...range("123zoo", 1, 182)
                    ].map(id => baseUrl + id);
                }
            },
            "PARKIN": {
                type: "generated", icon: "fa-tree",
                generator: () => Array.from(
                    { length: 27 },
                    (_, i) => `https://video.moenatmin.uk/parkin-apk.php?id=parkin${i + 1}`
                )
            },
            "MYANMAR WATER": {
                type: "generated", icon: "fa-droplet",
                generator: () => Array.from(
                    { length: 425 },
                    (_, i) => `https://video.moenatmin.uk/water-apk.php?id=water${i + 2}`
                )
            },
            "MYANMAR AUNTY": {
                type: "generated", icon: "fa-heart",
                generator: () => {
                    const baseUrl = "https://video.moenatmin.uk/anty-apk.php?id=";
                    return [
                        ...range("5anty", 1, 30),
                        ...range("4anty", 1, 17),
                        ...range("2anty", 1, 19),
                        ...range("1anty", 1, 42),
                        ...range("123anty", 1, 554)
                    ].map(id => baseUrl + id);
                }
            },
            "THINZAR WINT KYAW": {
                type: "generated", icon: "fa-wand-magic-sparkles",
                generator: () => Array.from(
                    { length: 46 },
                    (_, i) => `https://video.moenatmin.uk/thinzar-apk.php?id=thinzar${i + 1}`
                )
            },
            "MYANMAR HC": {
                type: "generated", icon: "fa-graduation-cap",
                generator: () => {
                    const baseUrl = "https://video.moenatmin.uk/class-apk.php?id=";
                    return [
                        ...range("19class", 1, 29),
                        ...range("5class", 1, 15),
                        ...range("4class", 1, 20),
                        ...range("3class", 1, 19),
                        ...range("2class", 1, 59),
                        ...range("1class", 1, 25),
                        ...range("123class", 161, 170),
                        ...range("123class", 1, 160)
                    ].map(id => baseUrl + id);
                }
            },
            "MYANMAR BIGO": {
                type: "generated", icon: "fa-video",
                generator: () => {
                    const baseUrl = "https://video.moenatmin.uk/bigo-apk.php?id=";
                    return [
                        ...range("21bigo", 1, 230),
                        ...range("20bigo", 1, 262),
                        ...range("19bigo", 1, 148),
                        ...range("18bigo", 1, 97),
                        ...range("17bigo", 1, 104),
                        ...range("6bigo", 1, 197),
                        ...range("5bigo", 1, 58),
                        ...range("4bigo", 1, 119),
                        ...range("3bigo", 1, 82),
                        ...range("2bigo", 1, 174),
                        ...range("1bigo", 1, 29),
                        ...range("bigo", 1, 860)
                    ].map(id => baseUrl + id);
                }
            },
            "THAZIN OO": {
                type: "generated", icon: "fa-fire",
                generator: () => Array.from(
                    { length: 60 },
                    (_, i) => `https://video.moenatmin.uk/thinzar-apk.php?id=thazinoo${i + 1}`
                )
            },
            "GENERAL": { 
                type: "json_api", 
                url: "aHR0cHM6Ly9tb2VuYXRtaW4udWsvdmlkZW9zLmpzb24=", 
                icon: "fa-globe" 
            }
        };

        // Internal State Storage
        let internalVideoStore = []; 
        let filteredVideoStore = [];
        let currentPage = 1;
