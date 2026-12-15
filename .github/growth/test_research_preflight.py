import unittest
from research_preflight import screen_new_product, completion_status, REQUIRED_STAGES, ROLES

class ResearchPreflightTests(unittest.TestCase):
    def test_existing_product(self):
        inventory = {"pages": [{"route": "/random-team-generator/"}]}
        self.assertFalse(screen_new_product(["/random-team-generator/index.html"], inventory)["eligible"])
        self.assertTrue(screen_new_product(["/new-game/"], inventory)["eligible"])
        self.assertFalse(screen_new_product(["/teams/"], inventory, ["/random-team-generator/"])["eligible"])

    def test_incomplete(self):
        self.assertEqual(completion_status({}, {})["status"], "PARTIAL")
        self.assertEqual(completion_status(dict.fromkeys(REQUIRED_STAGES, "completed"), dict.fromkeys(ROLES, "completed"))["status"], "COMPLETE")
