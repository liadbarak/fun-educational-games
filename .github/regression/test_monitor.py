import unittest

from monitor import CORE, ROTATION_SIZE, sample


class MonitorScheduleTests(unittest.TestCase):
    def test_core_stays_covered_and_rotation_reaches_every_resource(self):
        rotating = {f"/asset-{i}.svg" for i in range(200)}
        resources = [{"url": url} for url in sorted(CORE | rotating, reverse=True)]
        observed = set()
        for slot in range(12):
            urls = {item["url"] for item in sample(resources, slot)}
            self.assertTrue(CORE <= urls)
            self.assertEqual(len(urls), len(CORE) + ROTATION_SIZE)
            observed |= urls
        self.assertEqual(observed, CORE | rotating)

    def test_small_inventory_has_no_duplicate_requests(self):
        entries = [{"url": "/"}, {"url": "/a"}, {"url": "/b"}]
        self.assertEqual(sorted(item["url"] for item in sample(entries, 100)), ["/", "/a", "/b"])
